import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Sun,
  Moon,
  RotateCcw,
  Database,
  Bell,
  Lock,
} from 'lucide-react';
import { useForge } from '../../context/ForgeContext';
import { getSupabaseConfig } from '../../lib/supabase';
import { SafeImage } from '../shared/SafeImage';
import type { Difficulty, EquipmentType, UserProfile } from '../../types/fitness';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EQUIPMENT_LIST: EquipmentType[] = [
  'Barbell',
  'Dumbbell',
  'Cable',
  'Machine',
  'Bodyweight',
  'Kettlebell',
  'Pull-up Bar',
  'Resistance Band',
];
const GOALS: UserProfile['fitnessGoal'][] = [
  'Muscle Gain',
  'Fat Loss',
  'Strength',
  'Athletic Performance',
  'General Fitness',
];
const LEVELS: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export const ProfileSettingsSection: React.FC = () => {
  const {
    state,
    updateProfile,
    updateSettings,
    resetDemoData,
    toDisplayWeight,
    fromDisplayWeight,
    weightUnit,
  } = useForge();

  const [name, setName] = useState(state.profile.name);
  const [age, setAge] = useState(String(state.profile.age));
  const [heightCm, setHeightCm] = useState(String(state.profile.heightCm));
  const [weightDisplay, setWeightDisplay] = useState(String(toDisplayWeight(state.profile.weightKg)));
  const [goal, setGoal] = useState<UserProfile['fitnessGoal']>(state.profile.fitnessGoal);
  const [experience, setExperience] = useState<Difficulty>(state.profile.experience);
  const [preferredDays, setPreferredDays] = useState<string[]>(state.profile.preferredDays);
  const [equipment, setEquipment] = useState<EquipmentType[]>(state.profile.availableEquipment);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const supabaseInfo = getSupabaseConfig();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      age: Math.max(14, Math.min(99, Number(age) || 28)),
      heightCm: Math.max(120, Math.min(230, Number(heightCm) || 178)),
      weightKg: fromDisplayWeight(Number(weightDisplay) || toDisplayWeight(state.profile.weightKg)),
      fitnessGoal: goal,
      experience,
      preferredDays: preferredDays.length > 0 ? preferredDays : ['Mon', 'Wed', 'Fri'],
      availableEquipment: equipment,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUnitChange = (nextUnit: 'kg' | 'lb') => {
    if (nextUnit === state.settings.unit) return;
    updateSettings({ unit: nextUnit });
    const kg = state.profile.weightKg;
    const converted = nextUnit === 'lb' ? Math.round(kg * 2.20462 * 10) / 10 : Math.round(kg * 10) / 10;
    setWeightDisplay(String(converted));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Profile &amp; Settings
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Personalize your athlete profile, measurement units, theme, notifications, and privacy controls.
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Profile changes saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Athlete Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[var(--border-subtle)]">
            <SafeImage
              src={state.profile.avatar}
              alt={state.profile.name}
              className="h-16 w-16 rounded-2xl object-cover border border-[var(--border-strong)]"
            />
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{state.profile.name}</h2>
              <p className="text-xs text-[var(--text-muted)]">
                {state.profile.experience} · {state.profile.fitnessGoal}
              </p>
              <label className="mt-2 inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-[#FF6B24] hover:underline">
                <Camera className="h-3.5 w-3.5" /> Change Profile Picture
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Full Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-[var(--text-primary)]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-muted)]">Age</span>
              <input
                type="number"
                min={14}
                max={99}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 font-mono text-[var(--text-primary)]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-muted)]">Height (cm)</span>
              <input
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 font-mono text-[var(--text-primary)]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Current Weight ({weightUnit})
              </span>
              <input
                type="number"
                step="0.1"
                value={weightDisplay}
                onChange={(e) => setWeightDisplay(e.target.value)}
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 font-mono text-[var(--text-primary)]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-muted)]">Primary Fitness Goal</span>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as UserProfile['fitnessGoal'])}
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-[var(--text-primary)]"
              >
                {GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <div className="sm:col-span-2 space-y-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Training Experience</span>
              <div className="grid grid-cols-3 gap-2">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperience(lvl)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      experience === lvl
                        ? 'bg-[#FF6B24] border-[#FF6B24] text-white'
                        : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 space-y-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Preferred Workout Days</span>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const active = preferredDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setPreferredDays((prev) =>
                          prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        active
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

            <div className="sm:col-span-2 space-y-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Available Equipment</span>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_LIST.map((eq) => {
                  const active = equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() =>
                        setEquipment((prev) =>
                          prev.includes(eq) ? prev.filter((x) => x !== eq) : [...prev, eq],
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#FF6B24] text-white'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      {eq}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors"
            >
              Save Athlete Profile
            </button>
          </div>
        </form>

        {/* App Settings Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* Appearance & Units */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Preferences</h2>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Theme</p>
                <p className="text-xs text-[var(--text-muted)]">Switch dark obsidian or crisp light mode</p>
              </div>
              <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'dark' })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    state.settings.theme === 'dark' ? 'bg-[#FF6B24] text-white' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" /> Dark
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ theme: 'light' })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    state.settings.theme === 'light' ? 'bg-[#FF6B24] text-white' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" /> Light
                </button>
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Weight Units</p>
                <p className="text-xs text-[var(--text-muted)]">Applies to weights, PRs, and charts</p>
              </div>
              <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                {(['kg', 'lb'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => handleUnitChange(u)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold uppercase ${
                      state.settings.unit === u ? 'bg-[#FF6B24] text-white' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notifications & Privacy */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#FF6B24]" /> Notifications
            </h2>
            {(
              [
                ['workoutReminders', 'Workout schedule reminders'],
                ['hydrationAlerts', 'Hydration target nudges'],
                ['weeklySummary', 'Weekly progress recap'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                <span className="text-[var(--text-secondary)]">{label}</span>
                <input
                  type="checkbox"
                  checked={state.settings.notifications[key]}
                  onChange={(e) =>
                    updateSettings({
                      notifications: { ...state.settings.notifications, [key]: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#FF6B24]"
                />
              </label>
            ))}

            <div className="border-t border-[var(--border-subtle)] pt-4 space-y-4">
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#FF6B24]" /> Privacy
              </h2>
              {(
                [
                  ['showOnLeaderboard', 'Show my volume on Community Leaderboard'],
                  ['shareWorkoutStats', 'Include session stats on community posts'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                  <span className="text-[var(--text-secondary)]">{label}</span>
                  <input
                    type="checkbox"
                    checked={state.settings.privacy[key]}
                    onChange={(e) =>
                      updateSettings({
                        privacy: { ...state.settings.privacy, [key]: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#FF6B24]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Storage & Reset */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Database className="h-4 w-4 text-[#FF6B24]" /> Data Persistence
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Storage Engine:{' '}
              <strong className="text-[var(--text-primary)]">
                {supabaseInfo.isConfigured ? 'Supabase Cloud Ready' : 'Browser LocalStorage (Demo Persistent)'}
              </strong>
              . All workouts, meals, measurements, and settings automatically persist across reloads.
            </p>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Reset all local data?</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              This restores the initial FORGE X demo dataset and clears custom routines, meals, and photos stored in this browser.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
