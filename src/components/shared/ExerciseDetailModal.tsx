import React, { useState } from 'react';
import { X, Heart, Plus, Check, AlertTriangle, ShieldCheck, ListChecks } from 'lucide-react';
import { useForge } from '../../context/ForgeContext';
import { EXERCISE_MAP } from '../../data/exercises';
import { MUSCLE_MAP } from '../../data/muscles';
import { SafeImage } from './SafeImage';

export const ExerciseDetailModal: React.FC = () => {
  const {
    selectedExerciseId,
    closeExerciseModal,
    state,
    toggleFavoriteExercise,
    addExerciseToRoutine,
  } = useForge();

  const [targetRoutineId, setTargetRoutineId] = useState<string>(state.routines[0]?.id ?? '');
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!selectedExerciseId) return null;
  const exercise = EXERCISE_MAP[selectedExerciseId];
  if (!exercise) return null;

  const isFavorite = state.favoriteExerciseIds.includes(exercise.id);
  const primaryMuscleName = MUSCLE_MAP[exercise.primaryMuscle]?.name ?? exercise.primaryMuscle;
  const secondaryNames = exercise.secondaryMuscles
    .map((m) => MUSCLE_MAP[m]?.name ?? m)
    .join(', ');

  const effectiveRoutineId =
    state.routines.some((r) => r.id === targetRoutineId)
      ? targetRoutineId
      : state.routines[0]?.id ?? '';

  const handleAddToRoutine = () => {
    if (!effectiveRoutineId) return;
    addExerciseToRoutine(effectiveRoutineId, exercise.id);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={closeExerciseModal}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-64 w-full overflow-hidden">
          <SafeImage
            src={exercise.image}
            alt={exercise.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/40 to-transparent" />
          <button
            type="button"
            onClick={closeExerciseModal}
            aria-label="Close exercise details"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl bg-black/70 text-white hover:bg-[#FF6B24] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-5 left-6 right-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300 mb-1.5">
              <span>{exercise.category}</span>
              <span aria-hidden="true">·</span>
              <span>{exercise.equipment}</span>
              <span aria-hidden="true">·</span>
              <span>{exercise.difficulty}</span>
            </div>
            <h2 id="exercise-modal-title" className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {exercise.name}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-1">Primary Muscle</p>
              <p className="text-sm font-semibold text-[#FF6B24]">{primaryMuscleName}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-1">Secondary Muscles</p>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {secondaryNames || 'Isolation focus'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-1">Prescription</p>
              <p className="text-sm font-mono font-medium text-[var(--text-primary)]">{exercise.setsReps}</p>
            </div>
          </div>

          {/* Add to Workout Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
            <select
              value={effectiveRoutineId}
              onChange={(e) => setTargetRoutineId(e.target.value)}
              aria-label="Select workout routine"
              className="flex-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
            >
              {state.routines.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddToRoutine}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF6B24] hover:bg-[#FF8A45] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                {addedFeedback ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {addedFeedback ? 'Added to Routine' : 'Add to Workout'}
              </button>
              <button
                type="button"
                onClick={() => toggleFavoriteExercise(exercise.id)}
                aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
                className={`inline-flex items-center justify-center h-10 w-10 rounded-lg border transition-colors ${
                  isFavorite
                    ? 'border-[#FF6B24] bg-[#FF6B24]/15 text-[#FF6B24]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Step-by-step Instructions */}
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] mb-3">
              <ListChecks className="h-4 w-4 text-[#FF6B24]" />
              Execution Instructions
            </h3>
            <ol className="space-y-2.5">
              {exercise.instructions.map((step, idx) => (
                <li key={idx} className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <span className="font-mono text-xs font-semibold text-[#FF6B24] pt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Mistakes & Safety */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[var(--border-subtle)]">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mb-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Common Mistakes
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {exercise.commonMistakes.map((mistake, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {mistake}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] mb-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Safety Tips
              </h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {exercise.safetyTips.map((tip, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
