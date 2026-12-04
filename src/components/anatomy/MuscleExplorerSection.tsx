import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ChevronRight, Dumbbell, Layers, Sparkles } from 'lucide-react';
import type { Difficulty, MuscleGroupId } from '../../types/fitness';
import { MUSCLE_GROUPS, MUSCLE_MAP } from '../../data/muscles';
import { EXERCISES } from '../../data/exercises';
import { useForge } from '../../context/ForgeContext';

const Anatomy3DCanvas = lazy(() =>
  import('./Anatomy3DCanvas').then((m) => ({ default: m.Anatomy3DCanvas })),
);

const Interactive2DFallback: React.FC<{
  selectedMuscle: MuscleGroupId;
  onSelectMuscle: (id: MuscleGroupId) => void;
  onReturn3D: () => void;
}> = ({ selectedMuscle, onSelectMuscle, onReturn3D }) => {
  const [side, setSide] = useState<'front' | 'back'>('front');

  const regionFill = (id: MuscleGroupId) =>
    selectedMuscle === id ? '#FF6B24' : '#323948';

  return (
    <div className="h-[560px] lg:h-[640px] rounded-2xl border border-[var(--border-subtle)] bg-[#090B0F] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs text-[#FF6B24] font-semibold">Interactive 2D Anatomical Map</p>
          <p className="text-xs text-neutral-400">Lightweight fallback — click any anatomical region</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSide('front')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              side === 'front' ? 'bg-[#FF6B24] text-white' : 'bg-[#171A20] text-neutral-300'
            }`}
          >
            Front
          </button>
          <button
            type="button"
            onClick={() => setSide('back')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              side === 'back' ? 'bg-[#FF6B24] text-white' : 'bg-[#171A20] text-neutral-300'
            }`}
          >
            Back
          </button>
          <button
            type="button"
            onClick={onReturn3D}
            className="px-3 py-1.5 rounded-lg bg-[#171A20] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B24]"
          >
            3D View
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 260 440" className="h-full max-h-[460px] w-auto" role="img" aria-label="Interactive muscle map">
          {/* Head & Neck */}
          <ellipse cx="130" cy="36" rx="20" ry="24" fill="#1D222C" />
          <rect x="119" y="56" width="22" height="18" rx="6" fill="#1D222C" />

          {side === 'front' ? (
            <>
              {/* Traps */}
              <polygon points="118,68 92,84 118,86" fill={regionFill('traps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('traps')} />
              <polygon points="142,68 168,84 142,86" fill={regionFill('traps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('traps')} />
              {/* Front & Side Delts */}
              <ellipse cx="78" cy="96" rx="14" ry="18" fill={regionFill('side-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('side-deltoids')} />
              <ellipse cx="182" cy="96" rx="14" ry="18" fill={regionFill('side-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('side-deltoids')} />
              <ellipse cx="90" cy="94" rx="11" ry="14" fill={regionFill('front-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('front-deltoids')} />
              <ellipse cx="170" cy="94" rx="11" ry="14" fill={regionFill('front-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('front-deltoids')} />
              {/* Chest */}
              <rect x="94" y="88" width="34" height="36" rx="10" fill={regionFill('chest')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('chest')} />
              <rect x="132" y="88" width="34" height="36" rx="10" fill={regionFill('chest')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('chest')} />
              {/* Biceps */}
              <rect x="64" y="114" width="20" height="46" rx="10" fill={regionFill('biceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('biceps')} />
              <rect x="176" y="114" width="20" height="46" rx="10" fill={regionFill('biceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('biceps')} />
              {/* Forearms */}
              <rect x="58" y="164" width="18" height="54" rx="9" fill={regionFill('forearms')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('forearms')} />
              <rect x="184" y="164" width="18" height="54" rx="9" fill={regionFill('forearms')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('forearms')} />
              {/* Abs & Obliques */}
              <rect x="111" y="130" width="38" height="72" rx="10" fill={regionFill('abs')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('abs')} />
              <rect x="93" y="134" width="15" height="62" rx="7" fill={regionFill('obliques')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('obliques')} />
              <rect x="152" y="134" width="15" height="62" rx="7" fill={regionFill('obliques')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('obliques')} />
              {/* Quads */}
              <rect x="92" y="212" width="34" height="94" rx="14" fill={regionFill('quadriceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('quadriceps')} />
              <rect x="134" y="212" width="34" height="94" rx="14" fill={regionFill('quadriceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('quadriceps')} />
              {/* Calves */}
              <rect x="96" y="318" width="26" height="80" rx="12" fill={regionFill('calves')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('calves')} />
              <rect x="138" y="318" width="26" height="80" rx="12" fill={regionFill('calves')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('calves')} />
            </>
          ) : (
            <>
              {/* Traps */}
              <polygon points="130,66 94,90 130,118 166,90" fill={regionFill('traps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('traps')} />
              {/* Rear Delts */}
              <ellipse cx="82" cy="96" rx="14" ry="16" fill={regionFill('rear-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('rear-deltoids')} />
              <ellipse cx="178" cy="96" rx="14" ry="16" fill={regionFill('rear-deltoids')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('rear-deltoids')} />
              {/* Upper Back */}
              <rect x="102" y="102" width="56" height="32" rx="10" fill={regionFill('upper-back')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('upper-back')} />
              {/* Lats */}
              <polygon points="94,116 112,172 126,172 116,132" fill={regionFill('lats')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('lats')} />
              <polygon points="166,116 148,172 134,172 144,132" fill={regionFill('lats')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('lats')} />
              {/* Lower Back */}
              <rect x="114" y="148" width="32" height="44" rx="8" fill={regionFill('lower-back')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('lower-back')} />
              {/* Triceps */}
              <rect x="64" y="114" width="20" height="48" rx="10" fill={regionFill('triceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('triceps')} />
              <rect x="176" y="114" width="20" height="48" rx="10" fill={regionFill('triceps')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('triceps')} />
              {/* Forearms */}
              <rect x="58" y="166" width="18" height="52" rx="9" fill={regionFill('forearms')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('forearms')} />
              <rect x="184" y="166" width="18" height="52" rx="9" fill={regionFill('forearms')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('forearms')} />
              {/* Glutes */}
              <ellipse cx="111" cy="214" rx="22" ry="24" fill={regionFill('glutes')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('glutes')} />
              <ellipse cx="149" cy="214" rx="22" ry="24" fill={regionFill('glutes')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('glutes')} />
              {/* Hamstrings */}
              <rect x="94" y="242" width="32" height="68" rx="14" fill={regionFill('hamstrings')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('hamstrings')} />
              <rect x="134" y="242" width="32" height="68" rx="14" fill={regionFill('hamstrings')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('hamstrings')} />
              {/* Calves */}
              <rect x="96" y="318" width="26" height="80" rx="12" fill={regionFill('calves')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('calves')} />
              <rect x="138" y="318" width="26" height="80" rx="12" fill={regionFill('calves')} className="cursor-pointer hover:opacity-85" onClick={() => onSelectMuscle('calves')} />
            </>
          )}
        </svg>
      </div>
    </div>
  );
};

export const MuscleExplorerSection: React.FC = () => {
  const { openExerciseModal } = useForge();
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroupId>('chest');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [use2DFallback, setUse2DFallback] = useState(false);

  const muscleInfo = MUSCLE_MAP[selectedMuscle];

  const { primaryExercises, secondaryExercises } = useMemo(() => {
    const filterDiff = (d: Difficulty) => difficultyFilter === 'All' || d === difficultyFilter;
    return {
      primaryExercises: EXERCISES.filter(
        (ex) => ex.primaryMuscle === selectedMuscle && filterDiff(ex.difficulty),
      ),
      secondaryExercises: EXERCISES.filter(
        (ex) => ex.secondaryMuscles.includes(selectedMuscle) && filterDiff(ex.difficulty),
      ),
    };
  }, [selectedMuscle, difficultyFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            3D Muscle Explorer
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Click any muscle group on the 3D anatomy model or selector strip to inspect biomechanics and targeted exercises.
          </p>
        </div>
        <div className="text-xs text-[var(--text-muted)] font-mono">
          17 Anatomical Groups · Interactive WebGL
        </div>
      </div>

      {/* Quick 17-Muscle Selector Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
        {MUSCLE_GROUPS.map((m) => {
          const active = m.id === selectedMuscle;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMuscle(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#FF6B24] text-white'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#FF6B24]/60'
              }`}
            >
              {m.name}
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Interactive Split: 3D Scene (left) + Dynamic Anatomy Panel (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          {use2DFallback ? (
            <Interactive2DFallback
              selectedMuscle={selectedMuscle}
              onSelectMuscle={setSelectedMuscle}
              onReturn3D={() => setUse2DFallback(false)}
            />
          ) : (
            <Suspense
              fallback={
                <div className="h-[560px] lg:h-[640px] rounded-2xl border border-[var(--border-subtle)] bg-[#090B0F] flex items-center justify-center text-sm text-neutral-400">
                  Loading 3D muscular anatomy model...
                </div>
              }
            >
              <Anatomy3DCanvas
                selectedMuscle={selectedMuscle}
                onSelectMuscle={setSelectedMuscle}
                onFallbackRequest={() => setUse2DFallback(true)}
              />
            </Suspense>
          )}
        </div>

        {/* Dynamic Muscle Detail Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-6 lg:max-h-[640px] lg:overflow-y-auto">
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <p className="text-xs text-[#FF6B24] font-semibold">
              {muscleInfo.region} · {muscleInfo.defaultView === 'front' ? 'Anterior View' : 'Posterior View'}
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-1">{muscleInfo.name}</h2>
            <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">{muscleInfo.scientificName}</p>
            <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
              {muscleInfo.description}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-2">
              <strong className="text-[var(--text-primary)]">Primary Function:</strong> {muscleInfo.biomechanicalRole}
            </p>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Dumbbell className="h-4 w-4 text-[#FF6B24]" />
              Targeted Exercises
            </span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    difficultyFilter === diff
                      ? 'bg-[#FF6B24] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Exercises */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[var(--text-muted)]">
              Primary Exercises ({primaryExercises.length})
            </h3>
            {primaryExercises.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-2">
                No primary {difficultyFilter.toLowerCase()} exercises for this filter — switch to All to view full library.
              </p>
            ) : (
              <div className="space-y-2">
                {primaryExercises.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => openExerciseModal(ex.id)}
                    className="w-full text-left p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[#FF6B24] transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[#FF6B24] truncate transition-colors">
                        {ex.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {ex.equipment} · {ex.difficulty} · {ex.setsReps.split('·')[0].trim()}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[#FF6B24] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Secondary Exercises */}
          {secondaryExercises.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                Secondary Recruitment ({secondaryExercises.length})
              </h3>
              <div className="space-y-2">
                {secondaryExercises.slice(0, 5).map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => openExerciseModal(ex.id)}
                    className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-secondary)]/60 border border-[var(--border-subtle)] hover:border-[#FF6B24] transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[#FF6B24] truncate">
                        {ex.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {ex.equipment} · {ex.difficulty}
                      </p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workout Recommendations */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <h3 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B24]" />
              Training Recommendations
            </h3>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              {muscleInfo.workoutRecommendations.map((rec, idx) => (
                <li key={idx}>• {rec}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
