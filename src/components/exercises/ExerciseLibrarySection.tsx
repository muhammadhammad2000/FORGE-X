import React, { useMemo, useState } from 'react';
import { Search, Heart, Plus, Check, RotateCcw } from 'lucide-react';
import { EXERCISES } from '../../data/exercises';
import { MUSCLE_MAP } from '../../data/muscles';
import { useForge } from '../../context/ForgeContext';
import { SafeImage } from '../shared/SafeImage';
import type { Difficulty, EquipmentType, ExerciseCategory } from '../../types/fitness';

const CATEGORIES: Array<'All' | ExerciseCategory> = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Abs',
  'Cardio',
  'Full Body',
];

const EQUIPMENTS: Array<'All' | EquipmentType> = [
  'All',
  'Barbell',
  'Dumbbell',
  'Cable',
  'Machine',
  'Bodyweight',
  'Kettlebell',
  'Pull-up Bar',
  'Resistance Band',
];

const DIFFICULTIES: Array<'All' | Difficulty> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const ExerciseLibrarySection: React.FC = () => {
  const {
    state,
    toggleFavoriteExercise,
    openExerciseModal,
    addExerciseToRoutine,
  } = useForge();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ExerciseCategory>('All');
  const [equipment, setEquipment] = useState<'All' | EquipmentType>('All');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (category !== 'All' && ex.category !== category) return false;
      if (equipment !== 'All' && ex.equipment !== equipment) return false;
      if (difficulty !== 'All' && ex.difficulty !== difficulty) return false;
      if (onlyFavorites && !state.favoriteExerciseIds.includes(ex.id)) return false;
      if (q) {
        const primaryName = MUSCLE_MAP[ex.primaryMuscle]?.name.toLowerCase() ?? '';
        const match =
          ex.name.toLowerCase().includes(q) ||
          ex.category.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q) ||
          primaryName.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [search, category, equipment, difficulty, onlyFavorites, state.favoriteExerciseIds]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setEquipment('All');
    setDifficulty('All');
    setOnlyFavorites(false);
  };

  const handleQuickAdd = (e: React.MouseEvent, exerciseId: string) => {
    e.stopPropagation();
    const firstRoutine = state.routines[0];
    if (!firstRoutine) return;
    addExerciseToRoutine(firstRoutine.id, exerciseId);
    setQuickAddedId(exerciseId);
    window.setTimeout(() => setQuickAddedId((cur) => (cur === exerciseId ? null : cur)), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Exercise Library
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Explore {EXERCISES.length} biomechanical exercises with execution cues, common mistakes, and safety guidelines.
          </p>
        </div>
        <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
          Showing {filtered.length} of {EXERCISES.length} exercises
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises, muscles, or equipment..."
              className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={equipment}
              onChange={(e) => setEquipment(e.target.value as 'All' | EquipmentType)}
              aria-label="Filter by equipment"
              className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            >
              {EQUIPMENTS.map((eq) => (
                <option key={eq} value={eq}>
                  {eq === 'All' ? 'All Equipment' : eq}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'All' | Difficulty)}
              aria-label="Filter by difficulty"
              className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Levels' : d}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                onlyFavorites
                  ? 'bg-[#FF6B24] border-[#FF6B24] text-white'
                  : 'bg-[var(--bg-secondary)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[#FF6B24]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              Favourites ({state.favoriteExerciseIds.length})
            </button>
          </div>
        </div>

        {/* Category Segmented Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#FF6B24] text-white'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[var(--text-primary)]">No exercises match those filters</p>
          <p className="text-sm text-[var(--text-muted)]">
            Try clearing your search query or switching to another category or equipment filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B24] text-white text-sm font-semibold"
          >
            <RotateCcw className="h-4 w-4" /> Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((ex) => {
            const isFav = state.favoriteExerciseIds.includes(ex.id);
            const justAdded = quickAddedId === ex.id;
            const primaryName = MUSCLE_MAP[ex.primaryMuscle]?.name ?? ex.primaryMuscle;

            return (
              <article
                key={ex.id}
                onClick={() => openExerciseModal(ex.id)}
                className="group cursor-pointer rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[#FF6B24]/70 transition-colors flex flex-col"
              >
                <div className="relative h-40 w-full overflow-hidden bg-[#111317]">
                  <SafeImage
                    src={ex.image}
                    alt={ex.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/85 via-[#08090B]/20 to-transparent" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteExercise(ex.id);
                    }}
                    aria-label={isFav ? `Remove ${ex.name} from favourites` : `Save ${ex.name} to favourites`}
                    className={`absolute top-3 right-3 h-8 w-8 rounded-lg flex items-center justify-center transition-colors ${
                      isFav
                        ? 'bg-[#FF6B24] text-white'
                        : 'bg-black/65 text-neutral-300 hover:text-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                  <div className="absolute bottom-2.5 left-3 right-3 text-[11px] text-neutral-200 flex items-center gap-1.5">
                    <span>{ex.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ex.difficulty}</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[#FF6B24] transition-colors line-clamp-2">
                      {ex.name}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {primaryName} · {ex.equipment}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                    <span className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                      {ex.setsReps.split('·')[0].trim()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, ex.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--bg-secondary)] hover:bg-[#FF6B24] hover:text-white text-[var(--text-primary)]'
                      }`}
                    >
                      {justAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {justAdded ? 'Added' : 'Workout'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
