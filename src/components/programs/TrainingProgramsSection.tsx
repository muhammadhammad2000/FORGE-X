import React, { useState } from 'react';
import { Calendar, CheckCircle2, Play, ChevronRight, Dumbbell } from 'lucide-react';
import { TRAINING_PROGRAMS } from '../../data/workoutsAndPrograms';
import { EXERCISE_MAP } from '../../data/exercises';
import { useForge } from '../../context/ForgeContext';
import { SafeImage } from '../shared/SafeImage';

export const TrainingProgramsSection: React.FC = () => {
  const {
    state,
    startTrainingProgram,
    openExerciseModal,
    setActiveSection,
  } = useForge();

  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    state.activeProgram?.programId ?? TRAINING_PROGRAMS[0].id,
  );
  const [enrolledNotice, setEnrolledNotice] = useState<string | null>(null);

  const selectedProgram =
    TRAINING_PROGRAMS.find((p) => p.id === selectedProgramId) ?? TRAINING_PROGRAMS[0];
  const activeProgramMeta = TRAINING_PROGRAMS.find((p) => p.id === state.activeProgram?.programId);

  const progressPct = state.activeProgram
    ? Math.min(
        100,
        Math.round(
          (state.activeProgram.completedSessions /
            Math.max(1, state.activeProgram.totalPlannedSessions)) *
            100,
        ),
      )
    : 0;

  const handleStartProgram = (programId: string, name: string) => {
    startTrainingProgram(programId);
    setEnrolledNotice(name);
    window.setTimeout(() => setEnrolledNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Training Programs
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Structured multi-week splits with scheduled training days, recovery blocks, and automatic Workout Studio sync.
          </p>
        </div>
        <span className="text-xs font-mono text-[var(--text-muted)]">
          {TRAINING_PROGRAMS.length} Complete Curricula
        </span>
      </div>

      {/* Active Enrolled Program Banner */}
      {state.activeProgram && activeProgramMeta && (
        <div className="rounded-2xl border border-[#FF6B24]/40 bg-[var(--bg-card)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 flex-1">
            <div className="text-xs text-[#FF6B24] font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Active Training Plan · Started {state.activeProgram.startedDate}
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{activeProgramMeta.name}</h2>
            <div className="max-w-md pt-1">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-1.5 tabular-nums">
                <span>
                  {state.activeProgram.completedSessions} / {state.activeProgram.totalPlannedSessions} sessions
                </span>
                <span>{progressPct}% complete</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#FF6B24] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('workouts')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" />
            Train Active Plan
          </button>
        </div>
      )}

      {enrolledNotice && (
        <div className="p-4 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-sm text-emerald-400 flex items-center justify-between gap-3">
          <span>
            <strong>{enrolledNotice}</strong> is now your active training plan. All scheduled workouts have been added to Workout Studio.
          </span>
          <button
            type="button"
            onClick={() => setActiveSection('workouts')}
            className="text-xs font-semibold underline shrink-0"
          >
            Open Studio
          </button>
        </div>
      )}

      {/* Split Layout: Program Catalog (Left) + Detailed Weekly Schedule (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {TRAINING_PROGRAMS.map((prog) => {
            const isSelected = prog.id === selectedProgram.id;
            const isActive = state.activeProgram?.programId === prog.id;

            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setSelectedProgramId(prog.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-center gap-4 ${
                  isSelected
                    ? 'border-[#FF6B24] bg-[var(--bg-card)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/70 hover:border-[var(--border-strong)]'
                }`}
              >
                <SafeImage
                  src={prog.image}
                  alt={prog.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span>{prog.durationWeeks} weeks</span>
                    <span aria-hidden="true">·</span>
                    <span>{prog.daysPerWeek} days/wk</span>
                    <span aria-hidden="true">·</span>
                    <span>{prog.difficulty}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] truncate mt-0.5">
                    {prog.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                    {isActive ? 'Currently Active Plan' : prog.goal}
                  </p>
                </div>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 ${
                    isSelected ? 'text-[#FF6B24]' : 'text-[var(--text-muted)]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Selected Program Deep Dive */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
          <div className="relative h-52 w-full">
            <SafeImage
              src={selectedProgram.image}
              alt={selectedProgram.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/55 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#FF6B24] font-semibold">
                  {selectedProgram.durationWeeks} Weeks · {selectedProgram.daysPerWeek} Training Days · {selectedProgram.difficulty}
                </p>
                <h2 className="text-2xl font-bold text-white mt-1">{selectedProgram.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => handleStartProgram(selectedProgram.id, selectedProgram.name)}
                className="px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {state.activeProgram?.programId === selectedProgram.id
                  ? 'Restart Program'
                  : 'Start Program'}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {selectedProgram.description}
            </p>

            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2 mb-4">
                <Calendar className="h-4 w-4 text-[#FF6B24]" />
                Weekly Schedule Breakdown
              </h3>
              <div className="space-y-3">
                {selectedProgram.schedule.map((day) => (
                  <div
                    key={day.day}
                    className={`rounded-xl border p-4 ${
                      day.isRest
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-[#FF6B24] w-20">
                          {day.day}
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {day.title}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--text-muted)]">
                        {day.isRest ? 'Rest Day' : day.focus}
                      </span>
                    </div>

                    {!day.isRest && day.exerciseIds.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
                        {day.exerciseIds.map((exId) => {
                          const ex = EXERCISE_MAP[exId];
                          return (
                            <button
                              key={exId}
                              type="button"
                              onClick={() => openExerciseModal(exId)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#FF6B24] text-xs text-[var(--text-secondary)] hover:text-[#FF6B24] transition-colors"
                            >
                              <Dumbbell className="h-3 w-3 shrink-0" />
                              {ex?.name ?? exId}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
