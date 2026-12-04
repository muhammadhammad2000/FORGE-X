import type { MuscleGroupId, MuscleGroupInfo } from '../types/fitness';

export const MUSCLE_GROUPS: MuscleGroupInfo[] = [
  {
    id: 'chest',
    name: 'Chest',
    scientificName: 'Pectoralis Major & Minor',
    region: 'Upper Body',
    defaultView: 'front',
    cameraPosition: [0, 1.38, 2.35],
    cameraTarget: [0, 1.32, 0],
    description:
      'Thick fan-shaped anterior torso musculature divided into clavicular (upper) and sternocostal (mid/lower) heads responsible for horizontal adduction and shoulder flexion.',
    biomechanicalRole: 'Drives pushing force across pressing, dipping, and fly patterns.',
    workoutRecommendations: [
      'Pair one flat horizontal press with a 30-degree incline movement to load both sternal and clavicular fibers.',
      'Control the eccentric descent for 2–3 seconds and maintain scapular retraction throughout.',
      'Target 12–18 hard weekly sets split across 2 upper-body or push sessions.',
    ],
  },
  {
    id: 'front-deltoids',
    name: 'Front Deltoids',
    scientificName: 'Anterior Deltoid',
    region: 'Upper Body',
    defaultView: 'front',
    cameraPosition: [0.55, 1.48, 2.15],
    cameraTarget: [0, 1.42, 0],
    description:
      'Anterior shoulder cap originating at the lateral clavicle, strongly recruited during overhead pressing and incline pressing movements.',
    biomechanicalRole: 'Primary mover in shoulder flexion and overhead lockout stability.',
    workoutRecommendations: [
      'Prioritize compound overhead presses (barbell or seated dumbbell) early in your session.',
      'Avoid excessive direct front-raise volume if your program already includes heavy incline pressing.',
      'Keep ribs stacked over the pelvis on overhead presses to avoid lumbar hyperextension.',
    ],
  },
  {
    id: 'side-deltoids',
    name: 'Side Deltoids',
    scientificName: 'Lateral (Medial) Deltoid',
    region: 'Upper Body',
    defaultView: 'front',
    cameraPosition: [1.35, 1.46, 1.75],
    cameraTarget: [0, 1.42, 0],
    description:
      'Multipennate lateral shoulder musculature that builds shoulder width and abducts the arm away from the midline.',
    biomechanicalRole: 'Abducts the humerus and creates horizontal shoulder breadth.',
    workoutRecommendations: [
      'Train lateral raises in the 12–20 rep range with strict scapular plane elevation (15–30 degrees forward).',
      'Cable lateral raises provide consistent tension at the bottom stretched position.',
      'Recovers rapidly — responds well to 3–4 direct sessions per week.',
    ],
  },
  {
    id: 'rear-deltoids',
    name: 'Rear Deltoids',
    scientificName: 'Posterior Deltoid',
    region: 'Upper Body',
    defaultView: 'back',
    cameraPosition: [0.9, 1.48, -2.1],
    cameraTarget: [0, 1.42, 0],
    description:
      'Posterior shoulder fibers originating from the scapular spine, essential for balanced posture, shoulder health, and upper-back thickness.',
    biomechanicalRole: 'Horizontal shoulder abduction, external rotation, and shoulder extension.',
    workoutRecommendations: [
      'Use high-rep face pulls and reverse cable flyes (15–20 reps) to minimize trap takeover.',
      'Lead with the elbows sweeping wide rather than pinching the shoulder blades together aggressively.',
      'Pair rear-delt isolation at the end of Pull or Shoulder sessions.',
    ],
  },
  {
    id: 'biceps',
    name: 'Biceps',
    scientificName: 'Biceps Brachii & Brachialis',
    region: 'Upper Body',
    defaultView: 'front',
    cameraPosition: [0.95, 1.24, 2.0],
    cameraTarget: [0.18, 1.22, 0],
    description:
      'Two-headed anterior upper-arm flexors crossing both shoulder and elbow joints, paired with the deeper brachialis for arm thickness.',
    biomechanicalRole: 'Elbow flexion, forearm supination, and weak shoulder flexion.',
    workoutRecommendations: [
      'Combine stretched-position curls (incline dumbbell curl) with peak-contraction curls (preacher or cable curl).',
      'Include neutral-grip hammer curls to build brachialis and brachioradialis volume.',
      'Keep upper arms pinned cleanly without swinging the torso.',
    ],
  },
  {
    id: 'triceps',
    name: 'Triceps',
    scientificName: 'Triceps Brachii (Long, Lateral & Medial Heads)',
    region: 'Upper Body',
    defaultView: 'back',
    cameraPosition: [0.95, 1.26, -2.0],
    cameraTarget: [0.18, 1.24, 0],
    description:
      'Three-headed posterior upper-arm muscle accounting for roughly two-thirds of total upper-arm mass.',
    biomechanicalRole: 'Primary elbow extensor; long head also assists shoulder extension.',
    workoutRecommendations: [
      'Include overhead tricep extensions to maximally stretch and stimulate the long head.',
      'Pair with heavy close-grip presses or dips plus cable pressdowns for lateral head definition.',
      'Lock elbows smoothly without flaring shoulders forward.',
    ],
  },
  {
    id: 'forearms',
    name: 'Forearms',
    scientificName: 'Brachioradialis, Wrist Flexors & Extensors',
    region: 'Upper Body',
    defaultView: 'front',
    cameraPosition: [1.05, 1.0, 1.95],
    cameraTarget: [0.22, 0.98, 0],
    description:
      'Dense lower-arm musculature governing grip strength, wrist stability, and rotational torque under heavy pulls and carries.',
    biomechanicalRole: 'Grip force generation, wrist flexion/extension, and forearm pronation/supination.',
    workoutRecommendations: [
      'Train heavy dead hangs, farmer carries, and reverse curls before reaching for lifting straps.',
      'Add 2–3 sets of wrist curls at the end of Pull days for direct hypertrophy.',
      'Prioritize full finger closure and slow eccentrics to protect elbow tendons.',
    ],
  },
  {
    id: 'traps',
    name: 'Traps',
    scientificName: 'Trapezius (Upper, Middle & Lower Fibers)',
    region: 'Upper Body',
    defaultView: 'back',
    cameraPosition: [0, 1.54, -2.15],
    cameraTarget: [0, 1.48, 0],
    description:
      'Large diamond-shaped superficial back muscle spanning from the occipital skull down to the lower thoracic spine.',
    biomechanicalRole: 'Elevates, retracts, rotates, and stabilizes the scapulae under heavy axial loads.',
    workoutRecommendations: [
      'Heavy deadlifts, farmer carries, and barbell shrugs overload upper traps effectively.',
      'Do not neglect middle and lower traps — use chest-supported rows and face pulls.',
      'Pause for 1 full second at the top of each shrug instead of bouncing the load.',
    ],
  },
  {
    id: 'upper-back',
    name: 'Upper Back',
    scientificName: 'Rhomboids, Teres Major & Mid-Trapezius',
    region: 'Upper Body',
    defaultView: 'back',
    cameraPosition: [0, 1.38, -2.2],
    cameraTarget: [0, 1.34, 0],
    description:
      'Deep scapular retractors and thoracic stabilizers giving the back dense three-dimensional thickness and upright posture.',
    biomechanicalRole: 'Scapular retraction, adduction, and thoracic bracing during squats and pulls.',
    workoutRecommendations: [
      'Use wide-grip chest-supported rows and Pendlay rows pulling toward the mid-chest.',
      'Allow full scapular protraction at the bottom of every rep before retracting forcefully.',
      'Balance horizontal pulling volume 1:1 with horizontal pressing volume.',
    ],
  },
  {
    id: 'lats',
    name: 'Lats',
    scientificName: 'Latissimus Dorsi',
    region: 'Upper Body',
    defaultView: 'back',
    cameraPosition: [0, 1.24, -2.35],
    cameraTarget: [0, 1.2, 0],
    description:
      'Broadest muscle of the human back sweeping from the lower spine and iliac crest to the upper humerus, creating the athletic V-taper.',
    biomechanicalRole: 'Shoulder adduction, extension, and internal rotation.',
    workoutRecommendations: [
      'Combine vertical pulls (weighted pull-ups, lat pulldowns) with sagittal-plane close-grip rows.',
      'Cue driving elbows down toward the hips rather than pulling with the hands.',
      'Fully stretch the lats overhead at the top of vertical pulling movements.',
    ],
  },
  {
    id: 'lower-back',
    name: 'Lower Back',
    scientificName: 'Erector Spinae & Multifidus',
    region: 'Core',
    defaultView: 'back',
    cameraPosition: [0, 1.05, -2.2],
    cameraTarget: [0, 1.02, 0],
    description:
      'Paired paraspinal columns running along the lumbar and thoracic spine that resist flexion and transfer force from legs to upper body.',
    biomechanicalRole: 'Spinal extension and isometric anti-flexion under axial loading.',
    workoutRecommendations: [
      'Build resilient spinal strength through Romanian deadlifts, back extensions, and bird-dogs.',
      'Manage fatigue carefully — erectors accumulate significant stress from heavy squats and deadlifts.',
      'Maintain neutral lumbar bracing rather than hyperextending at lockout.',
    ],
  },
  {
    id: 'abs',
    name: 'Abs',
    scientificName: 'Rectus Abdominis & Transverse Abdominis',
    region: 'Core',
    defaultView: 'front',
    cameraPosition: [0, 1.08, 2.25],
    cameraTarget: [0, 1.06, 0],
    description:
      'Segmented anterior abdominal wall and deep corset stabilizer protecting the spine and creating trunk flexion torque.',
    biomechanicalRole: 'Spinal flexion, posterior pelvic tilt, and intra-abdominal bracing.',
    workoutRecommendations: [
      'Train abs progressively with loaded spinal flexion (cable crunches, hanging leg raises).',
      'Include anti-extension work such as ab-wheel rollouts and RKC planks.',
      'Exhale fully at peak contraction to maximize rib-to-pelvis shortening.',
    ],
  },
  {
    id: 'obliques',
    name: 'Obliques',
    scientificName: 'External & Internal Obliques',
    region: 'Core',
    defaultView: 'front',
    cameraPosition: [1.1, 1.08, 1.9],
    cameraTarget: [0, 1.06, 0],
    description:
      'Diagonal lateral torso muscles framing the waist and controlling rotational power and lateral spine stability.',
    biomechanicalRole: 'Trunk rotation, lateral flexion, and anti-rotation force transfer.',
    workoutRecommendations: [
      'Use cable woodchoppers and Pallof presses for rotational and anti-rotational strength.',
      'Add heavy single-arm suitcase carries to challenge lateral trunk stability.',
      'Perform controlled tempos without cranking the lumbar spine.',
    ],
  },
  {
    id: 'quadriceps',
    name: 'Quadriceps',
    scientificName: 'Rectus Femoris, Vastus Lateralis, Medialis & Intermedius',
    region: 'Lower Body',
    defaultView: 'front',
    cameraPosition: [0, 0.72, 2.45],
    cameraTarget: [0, 0.68, 0],
    description:
      'Four-headed anterior thigh powerhouse driving knee extension, squatting strength, sprinting acceleration, and vertical jump.',
    biomechanicalRole: 'Primary knee extensor; rectus femoris also assists hip flexion.',
    workoutRecommendations: [
      'Anchor leg days with deep knee-flexion compounds: back squats, front squats, or Bulgarian split squats.',
      'Include leg extensions to directly train the biarticular rectus femoris through full contraction.',
      'Elevate heels slightly if ankle dorsiflexion limits squat depth.',
    ],
  },
  {
    id: 'glutes',
    name: 'Glutes',
    scientificName: 'Gluteus Maximus, Medius & Minimus',
    region: 'Lower Body',
    defaultView: 'back',
    cameraPosition: [0, 0.88, -2.3],
    cameraTarget: [0, 0.86, 0],
    description:
      'Largest and strongest hip-extensor complex in the body, stabilizing the pelvis and generating explosive lower-body power.',
    biomechanicalRole: 'Hip extension, external rotation, abduction, and pelvic stabilization.',
    workoutRecommendations: [
      'Combine stretched-position loading (deep squats, walking lunges, RDLs) with peak-contraction hip thrusts.',
      'Pause at full hip extension with neutral pelvis rather than overarching the lower back.',
      'Train unilateral split squats to activate gluteus medius stabilization.',
    ],
  },
  {
    id: 'hamstrings',
    name: 'Hamstrings',
    scientificName: 'Biceps Femoris, Semitendinosus & Semimembranosus',
    region: 'Lower Body',
    defaultView: 'back',
    cameraPosition: [0, 0.68, -2.4],
    cameraTarget: [0, 0.64, 0],
    description:
      'Posterior thigh musculature crossing both hip and knee joints, critical for sprint deceleration, deadlift lockout, and knee protection.',
    biomechanicalRole: 'Hip extension and knee flexion.',
    workoutRecommendations: [
      'Pair one hip-hinge pattern (Romanian deadlift) with one knee-flexion movement (seated or lying leg curl).',
      'Seated leg curls train hamstrings in a lengthened hip-flexed position for superior hypertrophy.',
      'Control the eccentric lowering phase to build tendon resilience.',
    ],
  },
  {
    id: 'calves',
    name: 'Calves',
    scientificName: 'Gastrocnemius & Soleus',
    region: 'Lower Body',
    defaultView: 'back',
    cameraPosition: [0, 0.34, -2.15],
    cameraTarget: [0, 0.32, 0],
    description:
      'Lower-leg plantar flexors composed of the fast-twitch two-headed gastrocnemius and endurance-oriented deeper soleus.',
    biomechanicalRole: 'Ankle plantar flexion, push-off propulsion, and Achilles tendon stiffness.',
    workoutRecommendations: [
      'Pause for 2 seconds in the fully stretched bottom position to eliminate Achilles bounce.',
      'Train both straight-knee standing raises (gastrocnemius) and bent-knee seated raises (soleus).',
      'Accumulate 12–16 high-tension weekly sets across 2–3 sessions.',
    ],
  },
];

export const MUSCLE_MAP: Record<MuscleGroupId, MuscleGroupInfo> = MUSCLE_GROUPS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MuscleGroupId, MuscleGroupInfo>,
);
