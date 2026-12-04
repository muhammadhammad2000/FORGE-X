import React from 'react';
import {
  Play,
  Scan,
  Utensils,
  Bot,
  Plus,
  Droplets,
  Footprints,
  Check,
  Trophy,
  ArrowRight,
  Flame,
  Clock,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useForge } from '../../context/ForgeContext';
import { APP_IMAGES } from '../../data/assets';
import { TRAINING_PROGRAMS } from '../../data/workoutsAndPrograms';
import { SafeImage } from '../shared/SafeImage';

export const DashboardSection: React.FC = () => {
  const {
    state,
    derivedMetrics,
    todayActivity,
    addSteps,
    addWaterMl,
    setActiveSection,
    formatWeight,
    toDisplayWeight,
    weightUnit,
  } = useForge();

  const firstName = state.profile.name.split(' ')[0] || 'Athlete';
  const activeProgram = TRAINING_PROGRAMS.find((p) => p.id === state.activeProgram?.programId);
  const todaysRoutine = state.routines[0];

  const stepPct = Math.min(100, Math.round((todayActivity.steps / todayActivity.stepGoal) * 100));
  const waterPct = Math.min(100, Math.round((todayActivity.waterMl / todayActivity.waterGoalMl) * 100));
  const caloriePct = Math.min(
    100,
    Math.round((derivedMetrics.todayMealsTotals.calories / Math.max(1, state.nutritionTargets.calories)) * 100),
  );

  const weightChartData = state.measurements.map((m) => ({
    date: m.date.slice(5),
    weight: toDisplayWeight(m.weightKg),
  }));

  const recentWorkouts = state.completedWorkouts.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)] mb-1.5">
            {state.profile.experience} Athlete · Goal: {state.profile.fitnessGoal}
            {activeProgram ? ` · Active Plan: ${activeProgram.name}` : ''}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome back, {firstName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSection('anatomy')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] hover:border-[#FF6B24] text-sm font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <Scan className="h-4 w-4 text-[#FF6B24]" />
            3D Muscle Explorer
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('nutrition')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] hover:border-[#FF6B24] text-sm font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <Utensils className="h-4 w-4 text-[#FF6B24]" />
            Log Meal
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('coach')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] hover:border-[#FF6B24] text-sm font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <Bot className="h-4 w-4 text-[#FF6B24]" />
            Ask AI Coach
          </button>
        </div>
      </div>

      {/* Hero Split: Today's Workout Spotlight + Daily Trackers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Today's Workout Hero Card */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[#111317] min-h-[300px] flex flex-col justify-end">
          <SafeImage
            src={APP_IMAGES.heroAthlete}
            alt="FORGE X strength training session"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/65 to-[#08090B]/20" />
          <div className="relative p-6 sm:p-8 flex flex-col justify-end gap-4">
            <div className="text-xs text-neutral-300 flex flex-wrap items-center gap-2">
              <span className="text-[#FF6B24] font-semibold">Today&apos;s Session</span>
              <span aria-hidden="true">·</span>
              <span>{todaysRoutine ? `${todaysRoutine.exercises.length} exercises` : 'Ready to train'}</span>
              <span aria-hidden="true">·</span>
              <span>
                {derivedMetrics.dailyWorkoutCompleted ? 'Completed today' : 'Scheduled'}
              </span>
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {todaysRoutine ? todaysRoutine.name : 'Create Your First Session'}
              </h2>
              <p className="text-sm text-neutral-300 mt-1.5 max-w-xl">
                {todaysRoutine?.description || 'Open Workout Studio to pick a template or build a custom split.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveSection('workouts')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                {derivedMetrics.dailyWorkoutCompleted ? 'Log Another Session' : 'Launch Workout Studio'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('programs')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                View Program Split
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Daily Steps, Hydration & Nutrition Trackers */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col justify-between gap-5">
          {/* Step Counter */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Footprints className="h-4 w-4 text-[#FF6B24]" />
                Daily Steps
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addSteps(500)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] hover:bg-[#FF6B24] hover:text-white text-xs font-mono font-medium transition-colors"
                >
                  +500
                </button>
                <button
                  type="button"
                  onClick={() => addSteps(1000)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] hover:bg-[#FF6B24] hover:text-white text-xs font-mono font-medium transition-colors"
                >
                  +1k
                </button>
              </div>
            </div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {todayActivity.steps.toLocaleString()}
              </span>
              <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                / {todayActivity.stepGoal.toLocaleString()} ({stepPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF6B24] transition-all duration-300"
                style={{ width: `${stepPct}%` }}
              />
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)]" />

          {/* Water Intake */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Droplets className="h-4 w-4 text-sky-400" />
                Water Intake
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addWaterMl(250)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] hover:bg-sky-500 hover:text-white text-xs font-mono font-medium transition-colors"
                >
                  <Plus className="h-3 w-3" /> 250ml
                </button>
                <button
                  type="button"
                  onClick={() => addWaterMl(500)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] hover:bg-sky-500 hover:text-white text-xs font-mono font-medium transition-colors"
                >
                  <Plus className="h-3 w-3" /> 500ml
                </button>
              </div>
            </div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {(todayActivity.waterMl / 1000).toFixed(2)} L
              </span>
              <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                / {(todayActivity.waterGoalMl / 1000).toFixed(1)} L ({waterPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)]" />

          {/* Today's Fuel Summary */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-semibold text-[var(--text-primary)]">Daily Nutrition</span>
              <button
                type="button"
                onClick={() => setActiveSection('nutrition')}
                className="text-xs font-medium text-[#FF6B24] hover:underline"
              >
                Open Planner
              </button>
            </div>
            <div className="flex items-baseline justify-between text-xs text-[var(--text-muted)] font-mono tabular-nums mb-2">
              <span>
                <strong className="text-base text-[var(--text-primary)]">
                  {derivedMetrics.todayMealsTotals.calories}
                </strong>{' '}
                / {state.nutritionTargets.calories} kcal
              </span>
              <span>
                P {Math.round(derivedMetrics.todayMealsTotals.protein)}g · C{' '}
                {Math.round(derivedMetrics.todayMealsTotals.carbs)}g · F{' '}
                {Math.round(derivedMetrics.todayMealsTotals.fat)}g
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${caloriePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Full-Width KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
            <span>Daily Workout</span>
            <CheckCircle2 className="h-4 w-4 text-[#FF6B24]" />
          </div>
          <p className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {derivedMetrics.dailyWorkoutCompleted ? 'Completed' : 'Pending'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
            {derivedMetrics.dailyWorkoutCompleted
              ? `${formatWeight(derivedMetrics.todayVolumeKg, 0)} lifted today`
              : `${derivedMetrics.workoutsThisWeek} sessions logged this week`}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
            <span>Weekly Training Time</span>
            <Clock className="h-4 w-4 text-[#FF6B24]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {derivedMetrics.totalWorkoutMinutesThisWeek} min
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
            Across {derivedMetrics.workoutsThisWeek} sessions (last 7 days)
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
            <span>Calories Burned</span>
            <Activity className="h-4 w-4 text-[#FF6B24]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {derivedMetrics.caloriesBurnedThisWeek.toLocaleString()} kcal
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Estimated from logged sets (7d)
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-[#FF6B24]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {derivedMetrics.streakDays} {derivedMetrics.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Active training & step streak
          </p>
        </div>
      </div>

      {/* Weekly Calendar + Bodyweight Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Calendar + PRs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Weekly Activity Calendar</h2>
              <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                {derivedMetrics.weeklyCalendar.filter((d) => d.completed).length}/7 days trained
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {derivedMetrics.weeklyCalendar.map((day) => (
                <div
                  key={day.dateKey}
                  className={`flex flex-col items-center justify-center py-3 rounded-xl border text-center transition-colors ${
                    day.completed
                      ? 'bg-[#FF6B24]/15 border-[#FF6B24]/50 text-[var(--text-primary)]'
                      : day.isToday
                      ? 'bg-[var(--bg-secondary)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-secondary)]/50 border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <span className="text-[11px] font-medium mb-1.5">{day.dayLabel}</span>
                  <div
                    className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono ${
                      day.completed
                        ? 'bg-[#FF6B24] text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                    }`}
                  >
                    {day.completed ? <Check className="h-3.5 w-3.5" /> : day.dateKey.slice(-2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#FF6B24]" />
                Personal Records
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection('progress')}
                className="text-xs font-medium text-[#FF6B24] hover:underline"
              >
                All Analytics
              </button>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {state.personalRecords.slice(0, 5).map((pr) => (
                <div key={pr.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">{pr.exerciseName}</p>
                    <p className="text-xs text-[var(--text-muted)] font-mono">{pr.date}</p>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <span className="font-semibold text-[#FF6B24]">{formatWeight(pr.weightKg)}</span>
                    <span className="text-xs text-[var(--text-muted)] ml-1.5">× {pr.reps}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bodyweight Chart & Recent Workout History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Bodyweight Trend</h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Current: <span className="font-mono font-semibold text-[var(--text-primary)]">{formatWeight(state.profile.weightKg)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('progress')}
                className="text-xs font-medium text-[#FF6B24] hover:underline"
              >
                Log Measurement
              </button>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="forgeWeightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6B24" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#FF6B24" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,150,159,0.14)" vertical={false} />
                  <XAxis dataKey="date" stroke="#92969F" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#92969F"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={['dataMin - 1', 'dataMax + 1']}
                    unit={` ${weightUnit}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171A20',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '10px',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="#FF6B24"
                    strokeWidth={2.5}
                    fill="url(#forgeWeightGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent Workout History</h2>
              <button
                type="button"
                onClick={() => setActiveSection('workouts')}
                className="text-xs font-medium text-[#FF6B24] hover:underline"
              >
                Open Studio
              </button>
            </div>
            {recentWorkouts.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                No sessions logged yet. Start a workout to populate your history.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-left text-xs text-[var(--text-muted)]">
                      <th className="pb-2.5 font-medium">Workout</th>
                      <th className="pb-2.5 font-medium">Date</th>
                      <th className="pb-2.5 font-medium text-right">Duration</th>
                      <th className="pb-2.5 font-medium text-right">Volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {recentWorkouts.map((w) => (
                      <tr key={w.id} className="hover:bg-[var(--bg-secondary)]/50 transition-colors">
                        <td className="py-3 pr-3 font-medium text-[var(--text-primary)]">{w.routineName}</td>
                        <td className="py-3 pr-3 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          {w.date}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs text-right text-[var(--text-secondary)] tabular-nums">
                          {w.durationMinutes} min
                        </td>
                        <td className="py-3 font-mono text-xs text-right font-semibold text-[#FF6B24] tabular-nums">
                          {formatWeight(w.totalVolumeKg, 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
