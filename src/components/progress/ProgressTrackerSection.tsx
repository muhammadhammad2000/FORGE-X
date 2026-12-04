import React, { useMemo, useState } from 'react';
import {
  Plus,
  Camera,
  Trash2,
  Trophy,
  TrendingUp,
  Award,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useForge } from '../../context/ForgeContext';
import { getDateKey } from '../../data/seedState';

export const ProgressTrackerSection: React.FC = () => {
  const {
    state,
    addMeasurement,
    addProgressPhoto,
    deleteProgressPhoto,
    formatWeight,
    toDisplayWeight,
    fromDisplayWeight,
    weightUnit,
    derivedMetrics,
  } = useForge();

  const [range, setRange] = useState<'weekly' | 'monthly'>('monthly');
  const latestMeas = state.measurements[state.measurements.length - 1];

  const [weightInput, setWeightInput] = useState<string>(
    String(toDisplayWeight(latestMeas?.weightKg ?? state.profile.weightKg)),
  );
  const [chestInput, setChestInput] = useState<string>(String(latestMeas?.chestCm ?? 104));
  const [waistInput, setWaistInput] = useState<string>(String(latestMeas?.waistCm ?? 82));
  const [armsInput, setArmsInput] = useState<string>(String(latestMeas?.armsCm ?? 38));
  const [thighsInput, setThighsInput] = useState<string>(String(latestMeas?.thighsCm ?? 60));
  const [shouldersInput, setShouldersInput] = useState<string>(String(latestMeas?.shouldersCm ?? 124));
  const [savedMeasMsg, setSavedMeasMsg] = useState(false);

  // Progress photo upload state
  const [photoLabel, setPhotoLabel] = useState('Front Relaxed');
  const [photoNotes, setPhotoNotes] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [beforeId, setBeforeId] = useState<string>('');
  const [afterId, setAfterId] = useState<string>('');

  const filteredMeasurements = useMemo(() => {
    if (range === 'monthly') return state.measurements;
    return state.measurements.slice(-4);
  }, [state.measurements, range]);

  const weightAndWaistData = useMemo(
    () =>
      filteredMeasurements.map((m) => ({
        date: m.date.slice(5),
        weight: toDisplayWeight(m.weightKg),
        waist: m.waistCm,
        chest: m.chestCm,
        arms: m.armsCm,
      })),
    [filteredMeasurements, toDisplayWeight],
  );

  const volumeChartData = useMemo(() => {
    const slice = range === 'weekly' ? state.completedWorkouts.slice(0, 5) : state.completedWorkouts.slice(0, 12);
    return [...slice]
      .reverse()
      .map((w) => ({
        date: w.date.slice(5),
        volume: Math.round(toDisplayWeight(w.totalVolumeKg)),
        name: w.routineName,
      }));
  }, [state.completedWorkouts, range, toDisplayWeight]);

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const wNum = Number(weightInput);
    if (!Number.isFinite(wNum) || wNum <= 20) return;

    addMeasurement({
      date: getDateKey(0),
      weightKg: fromDisplayWeight(wNum),
      chestCm: Number(chestInput) || 100,
      waistCm: Number(waistInput) || 80,
      armsCm: Number(armsInput) || 36,
      thighsCm: Number(thighsInput) || 58,
      shouldersCm: Number(shouldersInput) || 120,
    });
    setSavedMeasMsg(true);
    window.setTimeout(() => setSavedMeasMsg(false), 2500);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setPhotoError('Please keep local progress photos under 2.5 MB for reliable browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addProgressPhoto({
          date: getDateKey(0),
          label: photoLabel.trim() || 'Check-in',
          weightKg: state.profile.weightKg,
          dataUrl: reader.result,
          notes: photoNotes.trim(),
        });
        setPhotoNotes('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const beforePhoto =
    state.progressPhotos.find((p) => p.id === beforeId) ??
    state.progressPhotos[state.progressPhotos.length - 1];
  const afterPhoto =
    state.progressPhotos.find((p) => p.id === afterId) ?? state.progressPhotos[0];

  const achievements = useMemo(() => {
    const items = [
      {
        title: `${state.completedWorkouts.length} Workouts Logged`,
        detail: 'Consistent training volume tracked in FORGE X.',
        date: state.completedWorkouts[0]?.date ?? getDateKey(0),
      },
      {
        title: `${derivedMetrics.streakDays}-Day Activity Streak`,
        detail: 'Consecutive days meeting training or step targets.',
        date: getDateKey(0),
      },
    ];
    state.personalRecords.slice(0, 3).forEach((pr) => {
      items.push({
        title: `PR: ${pr.exerciseName}`,
        detail: `${formatWeight(pr.weightKg)} × ${pr.reps} reps`,
        date: pr.date,
      });
    });
    return items;
  }, [state.completedWorkouts, state.personalRecords, derivedMetrics.streakDays, formatWeight]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Progress Tracker
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Monitor bodyweight, 5-site tape measurements, training volume, personal records, and visual check-ins.
          </p>
        </div>
        <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] self-start">
          {(['weekly', 'monthly'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                range === r
                  ? 'bg-[#FF6B24] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {r} View
            </button>
          ))}
        </div>
      </div>

      {/* Latest Body Measurements Strip */}
      {latestMeas && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Bodyweight', value: formatWeight(latestMeas.weightKg) },
            { label: 'Chest', value: `${latestMeas.chestCm} cm` },
            { label: 'Waist', value: `${latestMeas.waistCm} cm` },
            { label: 'Arms', value: `${latestMeas.armsCm} cm` },
            { label: 'Thighs', value: `${latestMeas.thighsCm} cm` },
            { label: 'Shoulders', value: `${latestMeas.shouldersCm} cm` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <p className="text-xs text-[var(--text-muted)]">{stat.label}</p>
              <p className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums mt-1">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#FF6B24]" />
              Bodyweight ({weightUnit}) &amp; Waist (cm)
            </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightAndWaistData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,150,159,0.14)" vertical={false} />
                <XAxis dataKey="date" stroke="#92969F" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#92969F" fontSize={11} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171A20',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '10px',
                    color: '#F5F5F5',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="weight" name={`Weight (${weightUnit})`} stroke="#FF6B24" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="waist" name="Waist (cm)" stroke="#38BDF8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Session Training Volume ({weightUnit})
            </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeChartData} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,150,159,0.14)" vertical={false} />
                <XAxis dataKey="date" stroke="#92969F" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#92969F" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171A20',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '10px',
                    color: '#F5F5F5',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="volume" name={`Volume (${weightUnit})`} fill="#FF6B24" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Log Measurements + Personal Records & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveMeasurement}
          className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Log Body Measurements</h2>
            {savedMeasMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: `Weight (${weightUnit})`, val: weightInput, set: setWeightInput },
              { label: 'Chest (cm)', val: chestInput, set: setChestInput },
              { label: 'Waist (cm)', val: waistInput, set: setWaistInput },
              { label: 'Arms (cm)', val: armsInput, set: setArmsInput },
              { label: 'Thighs (cm)', val: thighsInput, set: setThighsInput },
              { label: 'Shoulders (cm)', val: shouldersInput, set: setShouldersInput },
            ].map((field) => (
              <label key={field.label} className="space-y-1">
                <span className="text-[var(--text-muted)]">{field.label}</span>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
                />
              </label>
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="h-4 w-4" /> Save Today&apos;s Check-In
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Award className="h-4 w-4 text-[#FF6B24]" />
            Achievement Timeline &amp; Personal Records
          </h2>
          <div className="space-y-3">
            {achievements.map((ach, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--border-subtle)] last:border-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <Trophy className="h-4 w-4 text-[#FF6B24] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{ach.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{ach.detail}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[var(--text-muted)] shrink-0">{ach.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress Photos & Before/After Comparison */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#FF6B24]" />
              Progress Photos &amp; Before / After Comparison
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Photos are stored privately in your browser&apos;s local storage for side-by-side comparison.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={photoLabel}
              onChange={(e) => setPhotoLabel(e.target.value)}
              placeholder="Pose / Check-in label"
              className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs font-semibold transition-colors whitespace-nowrap">
              <Camera className="h-3.5 w-3.5" />
              Upload Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </div>

        {photoError && (
          <p className="text-xs text-red-400">{photoError}</p>
        )}

        {state.progressPhotos.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-[var(--border-strong)] text-center text-sm text-[var(--text-muted)]">
            No progress photos uploaded yet. Upload your first check-in photo above to unlock side-by-side before and after comparisons.
          </div>
        ) : (
          <div className="space-y-5">
            {state.progressPhotos.length >= 2 && beforePhoto && afterPhoto && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                {[
                  { title: 'Before', photo: beforePhoto, sel: beforeId || beforePhoto.id, onSel: setBeforeId },
                  { title: 'After', photo: afterPhoto, sel: afterId || afterPhoto.id, onSel: setAfterId },
                ].map((side) => (
                  <div key={side.title} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FF6B24]">{side.title}</span>
                      <select
                        value={side.sel}
                        onChange={(e) => side.onSel(e.target.value)}
                        className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                      >
                        {state.progressPhotos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.date} — {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <img
                      src={side.photo.dataUrl}
                      alt={`${side.title} progress check-in`}
                      className="h-64 w-full object-cover rounded-xl border border-[var(--border-subtle)]"
                    />
                    <p className="text-xs font-mono text-[var(--text-muted)]">
                      {side.photo.date} · {formatWeight(side.photo.weightKg)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {state.progressPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.label}
                    className="h-44 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => deleteProgressPhoto(photo.id)}
                    aria-label="Delete photo"
                    className="absolute top-2 right-2 h-8 w-8 rounded-lg bg-black/75 text-white hover:bg-red-600 flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <div className="p-2.5 text-xs">
                    <p className="font-semibold text-[var(--text-primary)] truncate">{photo.label}</p>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">
                      {photo.date} · {formatWeight(photo.weightKg)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
