import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, ZoomIn, ZoomOut, Eye, EyeOff, ChevronDown, ChevronUp } from 'lucide-react';
import type { MuscleGroupId } from '../../types/fitness';
import { MUSCLE_MAP } from '../../data/muscles';

interface Anatomy3DCanvasProps {
  selectedMuscle: MuscleGroupId;
  onSelectMuscle: (id: MuscleGroupId) => void;
  onFallbackRequest: () => void;
}

// Reusable scratch math objects (zero per-frame GC)
const _projVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function createMuscleStriationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    const shade = 112 + Math.round(Math.sin(i * 0.9) * 20);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 2.2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
}

interface MuscleMeshSpec {
  muscleId: MuscleGroupId;
  parts: Array<{
    type: 'sphere' | 'capsule' | 'cylinder';
    args: number[];
    pos: [number, number, number];
    rot?: [number, number, number];
    scale?: [number, number, number];
    mirrorX?: boolean;
  }>;
}

const ANATOMY_SPECS: MuscleMeshSpec[] = [
  // Chest (Pectoralis Major - sculpted bilateral fan)
  {
    muscleId: 'chest',
    parts: [
      { type: 'sphere', args: [0.135, 24, 18], pos: [0.1, 1.38, 0.115], rot: [0.12, 0.18, -0.1], scale: [1.08, 0.78, 0.56], mirrorX: true },
      { type: 'sphere', args: [0.09, 18, 14], pos: [0.16, 1.43, 0.088], rot: [0.1, 0.35, -0.22], scale: [1.15, 0.52, 0.48], mirrorX: true },
    ],
  },
  // Front Deltoids
  {
    muscleId: 'front-deltoids',
    parts: [
      { type: 'sphere', args: [0.075, 20, 16], pos: [0.245, 1.445, 0.055], rot: [0.2, 0.3, -0.25], scale: [0.85, 1.15, 0.78], mirrorX: true },
    ],
  },
  // Side Deltoids
  {
    muscleId: 'side-deltoids',
    parts: [
      { type: 'sphere', args: [0.082, 20, 16], pos: [0.285, 1.435, -0.005], rot: [0, 0, -0.18], scale: [0.82, 1.24, 0.92], mirrorX: true },
    ],
  },
  // Rear Deltoids
  {
    muscleId: 'rear-deltoids',
    parts: [
      { type: 'sphere', args: [0.074, 20, 16], pos: [0.245, 1.44, -0.068], rot: [-0.2, -0.35, -0.2], scale: [0.85, 1.1, 0.76], mirrorX: true },
    ],
  },
  // Traps (Upper yoke + upper thoracic diamond)
  {
    muscleId: 'traps',
    parts: [
      { type: 'capsule', args: [0.055, 0.14, 10, 18], pos: [0.1, 1.525, -0.035], rot: [0.18, 0.12, 0.92], scale: [1, 1, 0.85], mirrorX: true },
      { type: 'sphere', args: [0.11, 20, 16], pos: [0, 1.485, -0.095], scale: [1.3, 0.95, 0.52] },
    ],
  },
  // Upper Back (Rhomboids / Mid-Traps / Teres)
  {
    muscleId: 'upper-back',
    parts: [
      { type: 'sphere', args: [0.125, 22, 16], pos: [0.095, 1.375, -0.105], rot: [-0.1, -0.18, 0.12], scale: [0.95, 0.92, 0.56], mirrorX: true },
    ],
  },
  // Lats (Latissimus Dorsi sweeping V-taper)
  {
    muscleId: 'lats',
    parts: [
      { type: 'capsule', args: [0.078, 0.21, 12, 18], pos: [0.155, 1.245, -0.068], rot: [-0.12, -0.25, -0.28], scale: [0.92, 1.1, 0.65], mirrorX: true },
      { type: 'sphere', args: [0.095, 18, 14], pos: [0.18, 1.31, -0.035], rot: [0, -0.35, -0.2], scale: [0.7, 1.05, 0.85], mirrorX: true },
    ],
  },
  // Lower Back (Erector Spinae columns)
  {
    muscleId: 'lower-back',
    parts: [
      { type: 'capsule', args: [0.048, 0.17, 10, 16], pos: [0.052, 1.08, -0.098], rot: [0.05, 0, 0.04], scale: [1.05, 1, 0.72], mirrorX: true },
    ],
  },
  // Abs (6-pack segmented Rectus Abdominis)
  {
    muscleId: 'abs',
    parts: [
      { type: 'sphere', args: [0.048, 16, 14], pos: [0.045, 1.225, 0.12], scale: [0.95, 0.78, 0.55], mirrorX: true },
      { type: 'sphere', args: [0.047, 16, 14], pos: [0.044, 1.14, 0.124], scale: [0.94, 0.78, 0.55], mirrorX: true },
      { type: 'sphere', args: [0.045, 16, 14], pos: [0.04, 1.055, 0.12], scale: [0.92, 0.82, 0.54], mirrorX: true },
      { type: 'sphere', args: [0.056, 16, 14], pos: [0, 0.965, 0.112], scale: [1.15, 0.92, 0.55] },
    ],
  },
  // Obliques (Lateral External Obliques)
  {
    muscleId: 'obliques',
    parts: [
      { type: 'capsule', args: [0.056, 0.19, 10, 16], pos: [0.132, 1.09, 0.052], rot: [0.06, 0.35, 0.1], scale: [0.78, 1.05, 0.95], mirrorX: true },
    ],
  },
  // Biceps (Anterior Upper Arm)
  {
    muscleId: 'biceps',
    parts: [
      { type: 'capsule', args: [0.052, 0.16, 12, 18], pos: [0.305, 1.235, 0.032], rot: [0.04, 0, 0.12], scale: [0.92, 1.05, 0.92], mirrorX: true },
    ],
  },
  // Triceps (Posterior Upper Arm)
  {
    muscleId: 'triceps',
    parts: [
      { type: 'capsule', args: [0.056, 0.17, 12, 18], pos: [0.31, 1.24, -0.035], rot: [-0.04, 0, 0.12], scale: [0.95, 1.06, 0.95], mirrorX: true },
    ],
  },
  // Forearms
  {
    muscleId: 'forearms',
    parts: [
      { type: 'capsule', args: [0.044, 0.21, 10, 16], pos: [0.355, 0.98, 0.018], rot: [0.08, 0, 0.12], scale: [0.94, 1, 0.9], mirrorX: true },
    ],
  },
  // Glutes
  {
    muscleId: 'glutes',
    parts: [
      { type: 'sphere', args: [0.118, 22, 18], pos: [0.098, 0.905, -0.085], rot: [0.08, -0.15, 0], scale: [0.98, 1.08, 0.85], mirrorX: true },
    ],
  },
  // Quadriceps (Vastus Lateralis + Rectus Femoris + Vastus Medialis)
  {
    muscleId: 'quadriceps',
    parts: [
      { type: 'capsule', args: [0.072, 0.28, 12, 18], pos: [0.115, 0.695, 0.052], rot: [0.04, 0, -0.05], scale: [0.98, 1.05, 0.88], mirrorX: true },
      { type: 'capsule', args: [0.058, 0.24, 10, 16], pos: [0.155, 0.71, 0.012], rot: [0, 0, -0.09], scale: [0.85, 1.02, 0.95], mirrorX: true },
      { type: 'sphere', args: [0.056, 16, 14], pos: [0.082, 0.565, 0.055], scale: [0.88, 1.15, 0.8], mirrorX: true },
    ],
  },
  // Hamstrings
  {
    muscleId: 'hamstrings',
    parts: [
      { type: 'capsule', args: [0.072, 0.28, 12, 18], pos: [0.112, 0.68, -0.056], rot: [-0.04, 0, -0.04], scale: [1.0, 1.05, 0.9], mirrorX: true },
    ],
  },
  // Calves (Gastrocnemius twin heads + Soleus)
  {
    muscleId: 'calves',
    parts: [
      { type: 'capsule', args: [0.054, 0.21, 12, 16], pos: [0.115, 0.345, -0.046], rot: [-0.06, 0, 0.02], scale: [0.98, 1.0, 0.96], mirrorX: true },
      { type: 'sphere', args: [0.052, 16, 14], pos: [0.132, 0.38, -0.055], scale: [0.85, 1.25, 0.88], mirrorX: true },
    ],
  },
];

export const Anatomy3DCanvas: React.FC<Anatomy3DCanvasProps> = ({
  selectedMuscle,
  onSelectMuscle,
  onFallbackRequest,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<MuscleGroupId>(selectedMuscle);
  const onSelectRef = useRef(onSelectMuscle);
  const cameraCommandRef = useRef<
    ((pos: [number, number, number], target: [number, number, number]) => void) | null
  >(null);
  const zoomCommandRef = useRef<((factor: number) => void) | null>(null);
  const refreshMaterialsRef = useRef<(() => void) | null>(null);

  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleGroupId | null>(null);
  const [labelPos, setLabelPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [showLabels, setShowLabels] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  selectedRef.current = selectedMuscle;
  onSelectRef.current = onSelectMuscle;

  // Trigger smooth camera focus & highlight update when selectedMuscle changes from outside
  useEffect(() => {
    refreshMaterialsRef.current?.();
    const info = MUSCLE_MAP[selectedMuscle];
    if (info && cameraCommandRef.current) {
      cameraCommandRef.current(info.cameraPosition, info.cameraTarget);
    }
  }, [selectedMuscle]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const probe = detectSoftwareWebGL();
    if (!probe.supported) {
      setWebglError(true);
      return;
    }

    const isSoftwareGl = probe.isSoftwareGl;
    const width = Math.max(300, mount.clientWidth);
    const height = Math.max(460, mount.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090B0F');
    scene.fog = new THREE.FogExp2('#090B0F', 0.085);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0.35, 1.35, 3.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // Mandatory studio environment map via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Balanced 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight('#c4d5f5', '#17191f', 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff2e6', 1.85);
    keyLight.position.set(2.4, 3.6, 2.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -0.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ff7e38', 1.25);
    rimLight.position.set(-2.6, 2.2, -2.5);
    scene.add(rimLight);

    const backFill = new THREE.DirectionalLight('#8da9d4', 0.7);
    backFill.position.set(0.4, 1.6, -3.2);
    scene.add(backFill);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.02, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.55;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.update();

    // Procedural muscle striation bump texture
    const bumpTex = createMuscleStriationTexture();
    bumpTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const disposables: Array<{ dispose: () => void }> = [bumpTex, envRT];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // Architectural studio pedestal grounded at y = 0
    const pedestalGroup = new THREE.Group();
    const baseDiscMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.42, metalness: 0.65 }),
    );
    const baseDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.74, 0.04, 48)), baseDiscMat);
    baseDisc.position.y = -0.02;
    baseDisc.receiveShadow = true;
    pedestalGroup.add(baseDisc);

    const accentRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FF6B24',
        emissive: '#FF6B24',
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.3,
      }),
    );
    const accentRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.69, 0.006, 10, 64)), accentRingMat);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.002;
    pedestalGroup.add(accentRing);

    const gridFloor = new THREE.GridHelper(6, 20, '#242934', '#14171f');
    gridFloor.position.y = -0.041;
    pedestalGroup.add(gridFloor);
    scene.add(pedestalGroup);

    // Base neutral skeletal / structural torso & limbs armature (non-selectable subtle obsidian core)
    const anatomyRoot = new THREE.Group();
    scene.add(anatomyRoot);

    const armatureMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1c2029',
        roughness: 0.72,
        metalness: 0.14,
      }),
    );

    const addArmature = (
      geo: THREE.BufferGeometry,
      pos: [number, number, number],
      scale: [number, number, number] = [1, 1, 1],
      rot: [number, number, number] = [0, 0, 0],
    ) => {
      const mesh = new THREE.Mesh(trackGeo(geo), armatureMat);
      mesh.position.set(...pos);
      mesh.scale.set(...scale);
      mesh.rotation.set(...rot);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = true;
      anatomyRoot.add(mesh);
    };

    // Sculpted Head & Jaw
    addArmature(new THREE.SphereGeometry(0.112, 24, 20), [0, 1.72, 0.005], [0.88, 1.12, 0.96]);
    addArmature(new THREE.CylinderGeometry(0.056, 0.068, 0.12, 18), [0, 1.56, -0.005]);
    // Core ribcage, waist & pelvis chassis
    addArmature(new THREE.CylinderGeometry(0.185, 0.135, 0.44, 22), [0, 1.28, 0], [1.05, 1, 0.68]);
    addArmature(new THREE.CylinderGeometry(0.135, 0.148, 0.22, 20), [0, 0.96, 0], [1.05, 1, 0.72]);
    // Knees, shins, elbows, wrists, hands & grounded feet
    for (const side of [-1, 1]) {
      // Elbow & wrist joints
      addArmature(new THREE.SphereGeometry(0.046, 14, 12), [side * 0.33, 1.11, 0]);
      addArmature(new THREE.SphereGeometry(0.036, 14, 12), [side * 0.38, 0.84, 0.03], [0.85, 1.35, 0.65]);
      // Knees & ankles
      addArmature(new THREE.SphereGeometry(0.056, 16, 14), [side * 0.112, 0.48, 0.015]);
      addArmature(new THREE.CylinderGeometry(0.046, 0.036, 0.38, 16), [side * 0.112, 0.27, 0.005]);
      // Sculpted feet resting flush at y = 0
      addArmature(new THREE.CapsuleGeometry(0.036, 0.14, 8, 14), [side * 0.115, 0.038, 0.045], [1.0, 0.72, 1.0], [Math.PI / 2, 0, side * -0.08]);
    }

    // Build all 17 interactive muscle groups with distinct materials & raycast layer 1
    const muscleMaterials = new Map<MuscleGroupId, THREE.MeshStandardMaterial>();
    const muscleCenters = new Map<MuscleGroupId, THREE.Vector3>();
    const selectableMeshes: THREE.Mesh[] = [];

    for (const spec of ANATOMY_SPECS) {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#343b4a',
          emissive: '#000000',
          emissiveIntensity: 0,
          roughness: 0.44,
          metalness: 0.22,
          bumpMap: bumpTex,
          bumpScale: 0.008,
        }),
      );
      muscleMaterials.set(spec.muscleId, mat);

      const centerAccum = new THREE.Vector3();
      let count = 0;

      for (const part of spec.parts) {
        const sides = part.mirrorX ? [-1, 1] : [1];
        for (const side of sides) {
          let geo: THREE.BufferGeometry;
          if (part.type === 'sphere') {
            geo = new THREE.SphereGeometry(part.args[0], part.args[1], part.args[2]);
          } else if (part.type === 'capsule') {
            geo = new THREE.CapsuleGeometry(part.args[0], part.args[1], part.args[2], part.args[3]);
          } else {
            geo = new THREE.CylinderGeometry(part.args[0], part.args[1], part.args[2], part.args[3]);
          }
          trackGeo(geo);

          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(part.pos[0] * side, part.pos[1], part.pos[2]);
          if (part.rot) {
            mesh.rotation.set(part.rot[0], part.rot[1] * side, part.rot[2] * side);
          }
          if (part.scale) {
            mesh.scale.set(...part.scale);
          }
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = true;
          mesh.userData.muscleId = spec.muscleId;
          mesh.layers.enable(1);

          anatomyRoot.add(mesh);
          selectableMeshes.push(mesh);

          centerAccum.add(mesh.position);
          count++;
        }
      }

      if (count > 0) {
        muscleCenters.set(spec.muscleId, centerAccum.divideScalar(count));
      }
    }

    let currentHovered: MuscleGroupId | null = null;
    let animatingCamera = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastClock = performance.now();

    function applyMuscleMaterials() {
      const sel = selectedRef.current;
      for (const [id, mat] of muscleMaterials.entries()) {
        if (id === sel) {
          mat.color.set('#FF6B24');
          mat.emissive.set('#FF4F00');
          mat.emissiveIntensity = 0.72;
          mat.roughness = 0.3;
        } else if (id === currentHovered) {
          mat.color.set('#d9713b');
          mat.emissive.set('#FF6B24');
          mat.emissiveIntensity = 0.34;
          mat.roughness = 0.36;
        } else {
          mat.color.set('#384050');
          mat.emissive.set('#000000');
          mat.emissiveIntensity = 0;
          mat.roughness = 0.48;
        }
      }
    }

    function updateProjectedLabel() {
      if (!showLabelsRef.current) {
        setLabelPos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const focusId = currentHovered || selectedRef.current;
      const anchor = muscleCenters.get(focusId);
      if (!anchor) return;
      _projVec.copy(anchor).project(camera);
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;
      const x = ((_projVec.x + 1) / 2) * cw;
      const y = (-(_projVec.y - 1) / 2) * ch;
      const inView = _projVec.z < 1 && x > 24 && x < cw - 24 && y > 24 && y < ch - 24;
      setLabelPos({ x, y, visible: inView });
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.08, Math.max(0.001, (now - lastClock) / 1000));
        lastClock = now;

        if (animatingCamera) {
          const lambda = isSoftwareGl ? 14 : 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);

          const distPos = camera.position.distanceTo(_targetPos);
          const distLook = controls.target.distanceTo(_targetLook);
          if (distPos < 0.015 && distLook < 0.01) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            animatingCamera = false;
          } else {
            renderDirty = true;
          }
        }

        const dampingMoved = controls.update();
        if (dampingMoved && !isSoftwareGl) {
          renderDirty = true;
        }

        renderer.render(scene, camera);
        updateProjectedLabel();

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    cameraCommandRef.current = (pos, target) => {
      _targetPos.set(...pos);
      _targetLook.set(...target);
      animatingCamera = true;
      lastClock = performance.now();
      requestRender();
    };

    zoomCommandRef.current = (factor) => {
      animatingCamera = false;
      const offset = camera.position.clone().sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
      offset.setLength(nextLen);
      camera.position.copy(controls.target).add(offset);
      requestRender();
    };

    refreshMaterialsRef.current = () => {
      applyMuscleMaterials();
      requestRender();
    };

    controls.addEventListener('start', () => {
      animatingCamera = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    // Raycasting (layer 1, throttled pointermove, click vs drag guard)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let lastMoveCheck = 0;
    let downX = 0;
    let downY = 0;

    const getHitMuscle = (clientX: number, clientY: number): MuscleGroupId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(selectableMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.muscleId as MuscleGroupId) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return;
      const hit = getHitMuscle(e.clientX, e.clientY);
      if (hit) {
        onSelectRef.current(hit);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 45) return;
      lastMoveCheck = now;
      const hit = getHitMuscle(e.clientX, e.clientY);
      if (hit !== currentHovered) {
        currentHovered = hit;
        setHoveredMuscle(hit);
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
        applyMuscleMaterials();
        requestRender();
      }
    };

    const onPointerLeave = () => {
      if (currentHovered !== null) {
        currentHovered = null;
        setHoveredMuscle(null);
        renderer.domElement.style.cursor = 'grab';
        applyMuscleMaterials();
        requestRender();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };

    const canvasEl = renderer.domElement;
    canvasEl.style.cursor = 'grab';
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerleave', onPointerLeave);
    canvasEl.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(260, entry.contentRect.width);
        const h = Math.max(420, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(mount);

    applyMuscleMaterials();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="h-[540px] rounded-2xl border border-[var(--border-subtle)] bg-[#090B0F] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <p className="text-base font-semibold text-white">3D WebGL viewport unavailable on this device</p>
        <p className="text-sm text-neutral-400 max-w-sm">
          Switch to the interactive 2D anatomical selector to inspect all 17 muscle groups with zero GPU overhead.
        </p>
        <button
          type="button"
          onClick={onFallbackRequest}
          className="px-4 py-2 rounded-xl bg-[#FF6B24] text-white text-sm font-semibold"
        >
          Switch to Interactive 2D Anatomy
        </button>
      </div>
    );
  }

  const activeLabelMuscle = MUSCLE_MAP[hoveredMuscle || selectedMuscle];

  return (
    <div className="relative h-[560px] lg:h-[640px] w-full rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[#090B0F]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Top-Left Minimal Title Overlay (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-xl bg-[#111317]/90 border border-white/10 px-3.5 py-2">
        <p className="text-[11px] text-neutral-400">Drag to orbit · Scroll to zoom · Click muscle</p>
        <p className="text-sm font-semibold text-white mt-0.5">
          {MUSCLE_MAP[selectedMuscle].name}
          <span className="text-xs font-normal text-[#FF6B24] ml-2">
            {MUSCLE_MAP[selectedMuscle].scientificName}
          </span>
        </p>
      </div>

      {/* Projected Dynamic Muscle Label */}
      {showLabels && labelPos.visible && activeLabelMuscle && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full -mt-3 px-3 py-1.5 rounded-lg bg-[#111317]/95 border border-[#FF6B24]/70 text-xs font-semibold text-white whitespace-nowrap shadow-lg"
          style={{ left: `${labelPos.x}px`, top: `${labelPos.y}px` }}
        >
          {activeLabelMuscle.name}
        </div>
      )}

      {/* Collapsible Bottom Control Dock (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="mb-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#111317]/92 border border-white/12 text-[11px] font-medium text-neutral-300 hover:text-white transition-colors"
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {dockCollapsed ? 'Show Controls' : 'Hide Controls'}
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-[#111317]/95 border border-white/12 shadow-xl">
            <button
              type="button"
              onClick={() => cameraCommandRef.current?.([0, 1.15, 3.25], [0, 1.02, 0])}
              className="px-3 py-1.5 rounded-lg bg-[#1C2029] hover:bg-[#FF6B24] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Front View
            </button>
            <button
              type="button"
              onClick={() => cameraCommandRef.current?.([0, 1.15, -3.25], [0, 1.02, 0])}
              className="px-3 py-1.5 rounded-lg bg-[#1C2029] hover:bg-[#FF6B24] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Back View
            </button>
            <button
              type="button"
              onClick={() => cameraCommandRef.current?.([0.35, 1.35, 3.35], [0, 1.02, 0])}
              aria-label="Reset camera"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1C2029] hover:bg-white/15 text-xs font-medium text-neutral-200 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <div className="h-4 w-px bg-white/15 mx-0.5 hidden sm:block" />
            <button
              type="button"
              onClick={() => zoomCommandRef.current?.(0.84)}
              aria-label="Zoom in"
              className="p-1.5 rounded-lg bg-[#1C2029] hover:bg-white/15 text-neutral-200"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomCommandRef.current?.(1.18)}
              aria-label="Zoom out"
              className="p-1.5 rounded-lg bg-[#1C2029] hover:bg-white/15 text-neutral-200"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((s) => !s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1C2029] hover:bg-white/15 text-xs font-medium text-neutral-200 whitespace-nowrap"
            >
              {showLabels ? <Eye className="h-3.5 w-3.5 text-[#FF6B24]" /> : <EyeOff className="h-3.5 w-3.5" />}
              Labels
            </button>
            <button
              type="button"
              onClick={onFallbackRequest}
              className="px-2.5 py-1.5 rounded-lg bg-[#1C2029] hover:bg-white/15 text-xs font-medium text-neutral-300 whitespace-nowrap"
            >
              2D Map
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
