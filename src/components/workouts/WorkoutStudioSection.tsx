import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  Plus,
  Copy,
  Trash2,
  Edit3,
  Check,
  Timer,
  RotateCcw,
  CheckCircle2,
  Search,
  ChevronLeft,
  Award,
  Clock,
  Dumbbell,
} from 'lucide-react';
import { useForge } from '../../context/ForgeContext';
import { EXERCISES, EXERCISE_MAP } from '../../data/exercises';
import { getDateKey } from '../../data/seedState';
import type { CompletedExerciseLog, CompletedWorkout, RoutineExercise, WorkoutRoutine } from '../../types/fitness';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type StudioTab = 'routines' | 'builder' | 'active' | 'history';

interface LiveSetState {
  setNumber: number;
  weightDisplay: number;
  reps: number;
  completed: boolean;
}

interface LiveExerciseState {
  exerciseId: string;
  exerciseName: string;
  restSeconds: number;
  sets: LiveSetState[];
}

export const WorkoutStudioSection: React.FC = () => {
  const {
    state,
    saveRoutine,
    duplicateRoutine,
    deleteRoutine,
    logCompletedWorkout,
    openExerciseModal,
    formatWeight,
    toDisplayWeight,
    fromDisplayWeight,
    weightUnit,
  } = useForge();

  const [tab, setTab] = useState<StudioTab>('routines');
  const [filterTag, setFilterTag] = useState<string>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Builder state
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [builderName, setBuilderName] = useState('');
  const [builderDesc, setBuilderDesc] = useState('');
  const [builderDays, setBuilderDays] = useState<string[]>(['Mon', 'Thu']);
  const [builderExercises, setBuilderExercises] = useState<RoutineExercise[]>([]);
  const [pickerSearch, setPickerSearch] = useState('');
  const [builderError, setBuilderError] = useState('');

  // Live active workout state
  const [activeRoutine, setActiveRoutine] = useState<WorkoutRoutine | null>(null);
  const [liveExercises, setLiveExercises] = useState<LiveExerciseState[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [completionSummary, setCompletionSummary] = useState<CompletedWorkout | null>(null);

  // Elapsed workout timer
  useEffect(() => {
    if (tab !== 'active' || !activeRoutine || isPaused || completionSummary) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tab, activeRoutine, isPaused, completionSummary]);

  // Rest countdown timer
  useEffect(() => {
    if (restSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((r) => Math.max(0, r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restSecondsLeft]);

  const tags = useMemo(() => {
    const set = new Set<string>(['All']);
    state.routines.forEach((r) => set.add(r.categoryTag));
    return Array.from(set);
  }, [state.routines]);

  const filteredRoutines = useMemo(() => {
    if (filterTag === 'All') return state.routines;
    return state.routines.filter((r) => r.categoryTag === filterTag);
  }, [state.routines, filterTag]);

  const filteredPickerExercises = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return EXERCISES.slice(0, 16);
    return EXERCISES.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q),
    ).slice(0, 20);
  }, [pickerSearch]);

  const openNewBuilder = () => {
    setEditingRoutineId(null);
    setBuilderName('');
    setBuilderDesc('');
    setBuilderDays(['Mon', 'Thu']);
    setBuilderExercises([]);
    setBuilderError('');
    setTab('builder');
  };

  const openEditBuilder = (routine: WorkoutRoutine) => {
    setEditingRoutineId(routine.id);
    setBuilderName(routine.name);
    setBuilderDesc(routine.description);
    setBuilderDays(routine.days);
    setBuilderExercises(routine.exercises.map((e) => ({ ...e })));
    setBuilderError('');
    setTab('builder');
  };

  const handleSaveBuilder = () => {
    if (!builderName.trim()) {
      setBuilderError('Please enter a workout routine name.');
      return;
    }
    if (builderExercises.length === 0) {
      setBuilderError('Add at least one exercise to save this routine.');
      return;
    }
    const next: WorkoutRoutine = {
      id: editingRoutineId ?? `rtn-${Date.now()}`,
      name: builderName.trim(),
      description: builderDesc.trim() || 'Custom FORGE X training session.',
      days: builderDays.length > 0 ? builderDays : ['Mon'],
      categoryTag: 'Custom',
      isTemplate: false,
      exercises: builderExercises,
    };
    saveRoutine(next);
    setTab('routines');
  };

  const startLiveSession = (routine: WorkoutRoutine) => {
    setActiveRoutine(routine);
    setCompletionSummary(null);
    setElapsedSeconds(0);
    setIsPaused(false);
    setRestSecondsLeft(0);
    setLiveExercises(
      routine.exercises.map((item) => {
        const ex = EXERCISE_MAP[item.exerciseId];
        return {
          exerciseId: item.exerciseId,
          exerciseName: ex?.name ?? item.exerciseId,
          restSeconds: item.restSeconds,
          sets: Array.from({ length: item.sets }, (_, idx) => ({
            setNumber: idx + 1,
            weightDisplay: toDisplayWeight(item.targetWeightKg),
            reps: item.reps,
            completed: false,
          })),
        };
      }),
    );
    setTab('active');
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    setLiveExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const nextSets = ex.sets.map((s, j) => {
          if (j !== setIdx) return s;
          const nextDone = !s.completed;
          if (nextDone) {
            setRestSecondsLeft(ex.restSeconds);
          }
          return { ...s, completed: nextDone };
        });
        return { ...ex, sets: nextSets };
      }),
    );
  };

  const updateLiveSetField = (
    exIdx: number,
    setIdx: number,
    field: 'weightDisplay' | 'reps',
    value: number,
  ) => {
    setLiveExercises((prev) =>
      prev.map((ex, i) =>
        i !== exIdx
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s, j) =>
                j !== setIdx ? s : { ...s, [field]: Math.max(0, value) },
              ),
            },
      ),
    );
  };

  const liveStats = useMemo(() => {
    let completedSets = 0;
    let totalSets = 0;
    let totalVolumeKg = 0;
    let calories = 0;
    let completedExercises = 0;

    for (const ex of liveExercises) {
      const meta = EXERCISE_MAP[ex.exerciseId];
      let exCompletedSets = 0;
      for (const s of ex.sets) {
        totalSets++;
        if (s.completed) {
          completedSets++;
          exCompletedSets++;
          const kg = fromDisplayWeight(s.weightDisplay);
          totalVolumeKg += Math.max(kg, 10) * s.reps;
          calories += meta?.caloriesPerSet ?? 10;
        }
      }
      if (ex.sets.length > 0 && exCompletedSets === ex.sets.length) {
        completedExercises++;
      }
    }

    return {
      completedSets,
      totalSets,
      totalVolumeKg: Math.round(totalVolumeKg),
      calories: Math.max(calories, Math.round(elapsedSeconds / 15)),
      completedExercises,
    };
  }, [liveExercises, fromDisplayWeight, elapsedSeconds]);

  const handleFinishWorkout = () => {
    if (!activeRoutine) return;
    const exerciseLogs: CompletedExerciseLog[] = liveExercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      sets: ex.sets.map((s) => ({
        setNumber: s.setNumber,
        weightKg: fromDisplayWeight(s.weightDisplay),
        reps: s.reps,
        completed: s.completed,
      })),
    }));

    const summary: CompletedWorkout = {
      id: `cw-${Date.now()}`,
      routineId: activeRoutine.id,
      routineName: activeRoutine.name,
      date: getDateKey(0),
      startedAt: new Date().toISOString(),
      durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
      totalVolumeKg: liveStats.totalVolumeKg,
      caloriesBurned: liveStats.calories,
      completedSets: liveStats.completedSets,
      totalSets: liveStats.totalSets,
      exercises: exerciseLogs,
    };

    logCompletedWorkout(summary);
    setCompletionSummary(summary);
    setRestSecondsLeft(0);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Studio Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Workout Studio
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Plan custom splits, launch guided sessions, track rest intervals, and log lifting volume.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
            {(['routines', 'history'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === t
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t === 'routines' ? 'Routines & Templates' : `History (${state.completedWorkouts.length})`}
              </button>
            ))}
            {activeRoutine && (
              <button
                type="button"
                onClick={() => setTab('active')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab === 'active'
                    ? 'bg-[#FF6B24] text-white'
                    : 'text-[#FF6B24]'
                }`}
              >
                Live Session
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={openNewBuilder}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Routine
          </button>
        </div>
      </div>

      {/* ROUTINES & TEMPLATES VIEW */}
      {tab === 'routines' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilterTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  filterTag === tag
                    ? 'bg-[#FF6B24] text-white'
                    : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#FF6B24]/60'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredRoutines.map((routine) => {
              const totalSets = routine.exercises.reduce((sum, e) => sum + e.sets, 0);
              return (
                <div
                  key={routine.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] mb-1.5">
                      <span>
                        {routine.categoryTag} · {routine.days.join(', ')}
                      </span>
                      <span className="font-mono tabular-nums">{totalSets} sets</span>
                    </div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">{routine.name}</h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {routine.description}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                      {routine.exercises.slice(0, 4).map((item) => {
                        const ex = EXERCISE_MAP[item.exerciseId];
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between text-xs text-[var(--text-secondary)] gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => openExerciseModal(item.exerciseId)}
                              className="truncate hover:text-[#FF6B24] text-left transition-colors"
                            >
                              {ex?.name ?? item.exerciseId}
                            </button>
                            <span className="font-mono text-[var(--text-muted)] shrink-0 tabular-nums">
                              {item.sets}×{item.reps}
                            </span>
                          </li>
                        );
                      })}
                      {routine.exercises.length > 4 && (
                        <li className="text-xs text-[var(--text-muted)]">
                          +{routine.exercises.length - 4} more exercises
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => startLiveSession(routine)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Start Workout
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditBuilder(routine)}
                      aria-label={`Edit ${routine.name}`}
                      className="h-9 w-9 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[#FF6B24] text-[var(--text-secondary)] transition-colors"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateRoutine(routine.id)}
                      aria-label={`Duplicate ${routine.name}`}
                      className="h-9 w-9 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[#FF6B24] text-[var(--text-secondary)] transition-colors"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(routine.id)}
                      aria-label={`Delete ${routine.name}`}
                      className="h-9 w-9 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-red-500 hover:text-red-400 text-[var(--text-secondary)] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ROUTINE BUILDER / EDITOR VIEW */}
      {tab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setTab('routines')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <ChevronLeft className="h-4 w-4" /> Back to Routines
              </button>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {editingRoutineId ? 'Edit Workout Routine' : 'Create Custom Routine'}
              </h2>
            </div>

            {builderError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                {builderError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Routine Name
                </label>
                <input
                  type="text"
                  value={builderName}
                  onChange={(e) => setBuilderName(e.target.value)}
                  placeholder="e.g. Heavy Upper Hypertrophy"
                  className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Focus Notes
                </label>
                <input
                  type="text"
                  value={builderDesc}
                  onChange={(e) => setBuilderDesc(e.target.value)}
                  placeholder="e.g. Compound pressing + rear delts"
                  className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-2">
                Training Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const selected = builderDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setBuilderDays((prev) =>
                          prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[#FF6B24] text-white'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Selected Exercises ({builderExercises.length})
                </h3>
              </div>
              {builderExercises.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-[var(--border-strong)] text-center text-sm text-[var(--text-muted)]">
                  Select exercises from the library panel on the right to build your session.
                </div>
              ) : (
                <div className="space-y-3">
                  {builderExercises.map((item, idx) => {
                    const ex = EXERCISE_MAP[item.exerciseId];
                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {idx + 1}. {ex?.name ?? item.exerciseId}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBuilderExercises((prev) => prev.filter((x) => x.id !== item.id))
                            }
                            aria-label="Remove exercise"
                            className="text-[var(--text-muted)] hover:text-red-400 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                          <label className="space-y-1">
                            <span className="text-[var(--text-muted)]">Sets</span>
                            <input
                              type="number"
                              min={1}
                              max={12}
                              value={item.sets}
                              onChange={(e) =>
                                setBuilderExercises((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id ? { ...x, sets: Math.max(1, Number(e.target.value)) } : x,
                                  ),
                                )
                              }
                              className="w-full rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[var(--text-muted)]">Reps</span>
                            <input
                              type="number"
                              min={1}
                              max={50}
                              value={item.reps}
                              onChange={(e) =>
                                setBuilderExercises((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id ? { ...x, reps: Math.max(1, Number(e.target.value)) } : x,
                                  ),
                                )
                              }
                              className="w-full rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[var(--text-muted)]">Target ({weightUnit})</span>
                            <input
                              type="number"
                              min={0}
                              step={2.5}
                              value={toDisplayWeight(item.targetWeightKg)}
                              onChange={(e) =>
                                setBuilderExercises((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id
                                      ? { ...x, targetWeightKg: fromDisplayWeight(Number(e.target.value)) }
                                      : x,
                                  ),
                                )
                              }
                              className="w-full rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[var(--text-muted)]">Rest (sec)</span>
                            <input
                              type="number"
                              min={15}
                              max={300}
                              step={15}
                              value={item.restSeconds}
                              onChange={(e) =>
                                setBuilderExercises((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id
                                      ? { ...x, restSeconds: Math.max(15, Number(e.target.value)) }
                                      : x,
                                  ),
                                )
                              }
                              className="w-full rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setTab('routines')}
                className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveBuilder}
                className="px-5 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors"
              >
                Save Routine
              </button>
            </div>
          </div>

          {/* Exercise Picker Column */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Add Exercises</h3>
            <div className="relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Search by exercise, muscle, equipment..."
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {filteredPickerExercises.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{ex.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {ex.category} · {ex.equipment} · {ex.difficulty}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBuilderExercises((prev) => [
                        ...prev,
                        {
                          id: `be-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                          exerciseId: ex.id,
                          sets: 3,
                          reps: 10,
                          targetWeightKg: ex.equipment === 'Bodyweight' ? 0 : 40,
                          restSeconds: 90,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs font-semibold shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE LIVE WORKOUT & COMPLETION SUMMARY */}
      {tab === 'active' && activeRoutine && (
        completionSummary ? (
          <div className="max-w-2xl mx-auto rounded-2xl border border-[#FF6B24]/40 bg-[var(--bg-card)] p-8 text-center space-y-6">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FF6B24]/15 text-[#FF6B24] flex items-center justify-center">
              <Award className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#FF6B24] mb-1">Session Saved to History</p>
              <h2 className="text-3xl font-bold text-[var(--text-primary)]">{completionSummary.routineName}</h2>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                Dashboard metrics, streaks, and personal records have been updated automatically.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[var(--border-subtle)]">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Duration</p>
                <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums mt-1">
                  {completionSummary.durationMinutes} min
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Total Volume</p>
                <p className="font-mono text-xl font-bold text-[#FF6B24] tabular-nums mt-1">
                  {formatWeight(completionSummary.totalVolumeKg, 0)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Sets Logged</p>
                <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums mt-1">
                  {completionSummary.completedSets}/{completionSummary.totalSets}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Est. Burn</p>
                <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums mt-1">
                  {completionSummary.caloriesBurned} kcal
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveRoutine(null);
                  setCompletionSummary(null);
                  setTab('history');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold"
              >
                View Workout History
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRoutine(null);
                  setCompletionSummary(null);
                  setTab('routines');
                }}
                className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)]"
              >
                Back to Routines
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Live Session Sticky HUD */}
            <div className="rounded-2xl border border-[#FF6B24]/40 bg-[var(--bg-card)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#FF6B24] font-semibold">Live Workout In Progress</p>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{activeRoutine.name}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Elapsed</p>
                  <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                    {formatTimer(elapsedSeconds)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Completed Sets</p>
                  <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                    {liveStats.completedSets}/{liveStats.totalSets}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Volume</p>
                  <p className="font-mono text-xl font-bold text-[#FF6B24] tabular-nums">
                    {formatWeight(liveStats.totalVolumeKg, 0)}
                  </p>
                </div>

                {restSecondsLeft > 0 && (
                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FF6B24]/15 border border-[#FF6B24]/40">
                    <Timer className="h-4 w-4 text-[#FF6B24]" />
                    <span className="font-mono text-sm font-bold text-[#FF6B24] tabular-nums">
                      Rest {formatTimer(restSecondsLeft)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRestSecondsLeft((r) => r + 15)}
                      className="text-xs text-[var(--text-primary)] hover:text-[#FF6B24] font-mono px-1"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestSecondsLeft(0)}
                      aria-label="Skip rest timer"
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishWorkout}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Finish Workout
                  </button>
                </div>
              </div>
            </div>

            {/* Exercise Set Checklists */}
            <div className="space-y-4">
              {liveExercises.map((ex, exIdx) => {
                const doneCount = ex.sets.filter((s) => s.completed).length;
                return (
                  <div
                    key={`${ex.exerciseId}-${exIdx}`}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => openExerciseModal(ex.exerciseId)}
                          className="text-base font-bold text-[var(--text-primary)] hover:text-[#FF6B24] text-left transition-colors"
                        >
                          {exIdx + 1}. {ex.exerciseName}
                        </button>
                        <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
                          Rest target: {ex.restSeconds}s · {doneCount}/{ex.sets.length} sets done
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRestSecondsLeft(ex.restSeconds)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-secondary)] hover:text-[#FF6B24]"
                      >
                        <Timer className="h-3.5 w-3.5" /> Start {ex.restSeconds}s Rest
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs text-[var(--text-muted)] border-b border-[var(--border-subtle)] text-left">
                            <th className="pb-2 w-16">Set</th>
                            <th className="pb-2">Load ({weightUnit})</th>
                            <th className="pb-2">Reps</th>
                            <th className="pb-2 text-right">Complete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {ex.sets.map((s, setIdx) => (
                            <tr
                              key={s.setNumber}
                              className={s.completed ? 'bg-emerald-500/8' : ''}
                            >
                              <td className="py-2.5 font-mono text-xs text-[var(--text-muted)]">
                                Set {s.setNumber}
                              </td>
                              <td className="py-2.5 pr-3">
                                <input
                                  type="number"
                                  min={0}
                                  step={2.5}
                                  value={s.weightDisplay}
                                  onChange={(e) =>
                                    updateLiveSetField(exIdx, setIdx, 'weightDisplay', Number(e.target.value))
                                  }
                                  className="w-24 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-sm text-[var(--text-primary)] tabular-nums"
                                />
                              </td>
                              <td className="py-2.5 pr-3">
                                <input
                                  type="number"
                                  min={1}
                                  max={100}
                                  value={s.reps}
                                  onChange={(e) =>
                                    updateLiveSetField(exIdx, setIdx, 'reps', Number(e.target.value))
                                  }
                                  className="w-20 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-sm text-[var(--text-primary)] tabular-nums"
                                />
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleSetComplete(exIdx, setIdx)}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    s.completed
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-[var(--bg-secondary)] border border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[#FF6B24]'
                                  }`}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  {s.completed ? 'Done' : 'Log Set'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}

      {/* WORKOUT HISTORY TAB */}
      {tab === 'history' && (
        <div className="space-y-4">
          {state.completedWorkouts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-3">
              <Dumbbell className="h-8 w-8 text-[#FF6B24] mx-auto" />
              <h3 className="text-lg font-bold text-[var(--text-primary)]">No workouts logged yet</h3>
              <p className="text-sm text-[var(--text-muted)]">
                Launch any template or custom routine to start building your training log.
              </p>
              <button
                type="button"
                onClick={() => setTab('routines')}
                className="px-4 py-2 rounded-xl bg-[#FF6B24] text-white text-sm font-semibold"
              >
                Browse Routines
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.completedWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-[var(--text-muted)]">{w.date}</p>
                      <h3 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                        {w.routineName}
                      </h3>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#FF6B24] tabular-nums">
                      {formatWeight(w.totalVolumeKg, 0)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] font-mono tabular-nums pt-2 border-t border-[var(--border-subtle)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" /> {w.durationMinutes} min
                    </span>
                    <span>
                      {w.completedSets}/{w.totalSets} sets
                    </span>
                    <span>{w.caloriesBurned} kcal</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Delete workout routine?</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              This removes the routine from your studio list. Previously logged sessions remain safely in your history.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteRoutine(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
