import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Droplets,
  Info,
  Check,
  Utensils,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { FOOD_DATABASE, MEAL_PLAN_PRESETS } from '../../data/nutrition';
import { useForge } from '../../context/ForgeContext';
import type { FoodItem, MealSlot } from '../../types/fitness';

const MEAL_SLOTS: Array<{ id: MealSlot; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
];

export const NutritionSection: React.FC = () => {
  const {
    state,
    todayKey,
    todayActivity,
    derivedMetrics,
    addWaterMl,
    addLoggedMeal,
    deleteLoggedMeal,
    updateNutritionTargets,
  } = useForge();

  const [activeTab, setActiveTab] = useState<'tracker' | 'plans' | 'history'>('tracker');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('lunch');
  const [foodSearch, setFoodSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(FOOD_DATABASE[0]);
  const [servings, setServings] = useState<number>(1);
  const [editingTargets, setEditingTargets] = useState(false);
  const [draftTargets, setDraftTargets] = useState(state.nutritionTargets);

  const todayMeals = useMemo(
    () => state.loggedMeals.filter((m) => m.date === todayKey),
    [state.loggedMeals, todayKey],
  );

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    if (!q) return FOOD_DATABASE;
    return FOOD_DATABASE.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q),
    );
  }, [foodSearch]);

  const totals = derivedMetrics.todayMealsTotals;
  const targets = state.nutritionTargets;

  const macroChartData = [
    { name: 'Protein (g)', current: Math.round(totals.protein), target: targets.protein, color: '#FF6B24' },
    { name: 'Carbs (g)', current: Math.round(totals.carbs), target: targets.carbs, color: '#38BDF8' },
    { name: 'Fat (g)', current: Math.round(totals.fat), target: targets.fat, color: '#F59E0B' },
  ];

  const handleLogFood = () => {
    if (!selectedFood || servings <= 0) return;
    addLoggedMeal({
      date: todayKey,
      slot: selectedSlot,
      foodId: selectedFood.id,
      foodName: selectedFood.name,
      servings,
      servingLabel: selectedFood.servingLabel,
      calories: Math.round(selectedFood.calories * servings),
      protein: Math.round(selectedFood.protein * servings * 10) / 10,
      carbs: Math.round(selectedFood.carbs * servings * 10) / 10,
      fat: Math.round(selectedFood.fat * servings * 10) / 10,
    });
    setServings(1);
  };

  const applyMealPlan = (planId: string) => {
    const plan = MEAL_PLAN_PRESETS.find((p) => p.id === planId);
    if (!plan) return;
    const next = {
      calories: plan.calories,
      protein: plan.protein,
      carbs: plan.carbs,
      fat: plan.fat,
      activePlanId: plan.id,
    };
    updateNutritionTargets(next);
    setDraftTargets(next);
  };

  const mealsGroupedByDate = useMemo(() => {
    const map = new Map<string, typeof state.loggedMeals>();
    for (const entry of state.loggedMeals) {
      const list = map.get(entry.date) ?? [];
      list.push(entry);
      map.set(entry.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [state.loggedMeals]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Nutrition &amp; Diet Planner
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Track daily calories, macronutrients, hydration, and goal-aligned meal plans.
          </p>
        </div>
        <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] self-start">
          {(
            [
              ['tracker', 'Daily Log'],
              ['plans', 'Meal Plans'],
              ['history', 'Meal History'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === id
                  ? 'bg-[#FF6B24] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Transparent Non-Medical Disclaimer */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        <Info className="h-4 w-4 text-[#FF6B24] shrink-0 mt-0.5" />
        <span>
          Nutritional totals are calculated from standard reference serving values for educational fitness tracking and are not medically precise dietary prescriptions.
        </span>
      </div>

      {/* Macro Summary & Hydration Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Calories', value: totals.calories, target: targets.calories, unit: 'kcal', color: 'bg-[#FF6B24]' },
          { label: 'Protein', value: Math.round(totals.protein), target: targets.protein, unit: 'g', color: 'bg-emerald-500' },
          { label: 'Carbs', value: Math.round(totals.carbs), target: targets.carbs, unit: 'g', color: 'bg-sky-400' },
          { label: 'Fat', value: Math.round(totals.fat), target: targets.fat, unit: 'g', color: 'bg-amber-400' },
        ].map((item) => {
          const pct = Math.min(100, Math.round((item.value / Math.max(1, item.target)) * 100));
          return (
            <div key={item.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-1">
                <span>{item.label}</span>
                <span className="font-mono tabular-nums">{pct}%</span>
              </div>
              <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {item.value}{' '}
                <span className="text-xs font-normal text-[var(--text-muted)]">
                  / {item.target} {item.unit}
                </span>
              </p>
              <div className="h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden mt-2.5">
                <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}

        {/* Hydration Card */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5 text-sky-400" /> Water
            </span>
            <button
              type="button"
              onClick={() => addWaterMl(250)}
              className="text-sky-400 hover:underline font-mono font-semibold"
            >
              +250ml
            </button>
          </div>
          <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums mt-1">
            {(todayActivity.waterMl / 1000).toFixed(2)}{' '}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              / {(todayActivity.waterGoalMl / 1000).toFixed(1)} L
            </span>
          </p>
          <div className="h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden mt-2.5">
            <div
              className="h-full rounded-full bg-sky-400"
              style={{
                width: `${Math.min(100, Math.round((todayActivity.waterMl / todayActivity.waterGoalMl) * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* DAILY TRACKER TAB */}
      {activeTab === 'tracker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Food Search & Quick Add */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)]">Add Food Item</h2>
              <button
                type="button"
                onClick={() => {
                  setDraftTargets(state.nutritionTargets);
                  setEditingTargets((v) => !v);
                }}
                className="text-xs font-medium text-[#FF6B24] hover:underline"
              >
                {editingTargets ? 'Close Targets' : 'Edit Targets'}
              </button>
            </div>

            {editingTargets && (
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] space-y-3">
                <p className="text-xs font-semibold text-[var(--text-primary)]">Custom Daily Targets</p>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {(
                    [
                      ['calories', 'Calories (kcal)'],
                      ['protein', 'Protein (g)'],
                      ['carbs', 'Carbs (g)'],
                      ['fat', 'Fat (g)'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="space-y-1">
                      <span className="text-[var(--text-muted)]">{label}</span>
                      <input
                        type="number"
                        min={20}
                        value={draftTargets[key]}
                        onChange={(e) =>
                          setDraftTargets((prev) => ({ ...prev, [key]: Math.max(0, Number(e.target.value)) }))
                        }
                        className="w-full rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[var(--text-primary)]"
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateNutritionTargets(draftTargets);
                    setEditingTargets(false);
                  }}
                  className="w-full py-2 rounded-lg bg-[#FF6B24] text-white text-xs font-semibold"
                >
                  Save Daily Targets
                </button>
              </div>
            )}

            {/* Meal Slot Selector */}
            <div className="grid grid-cols-4 gap-1.5">
              {MEAL_SLOTS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlot(slot.id)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedSlot === slot.id
                      ? 'bg-[#FF6B24] text-white'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            {/* Food Search */}
            <div className="relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={foodSearch}
                onChange={(e) => setFoodSearch(e.target.value)}
                placeholder="Search chicken, oats, salmon, rice..."
                className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {filteredFoods.map((food) => {
                const active = selectedFood?.id === food.id;
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => setSelectedFood(food)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'border-[#FF6B24] bg-[#FF6B24]/10'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{food.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {food.servingLabel} · P {food.protein}g · C {food.carbs}g · F {food.fat}g
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#FF6B24] shrink-0 tabular-nums">
                      {food.calories} kcal
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Food Quantity & Log Button */}
            {selectedFood && (
              <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{selectedFood.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">1 serving = {selectedFood.servingLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[var(--text-muted)]" htmlFor="serving-qty">
                      Servings
                    </label>
                    <input
                      id="serving-qty"
                      type="number"
                      min={0.25}
                      max={10}
                      step={0.25}
                      value={servings}
                      onChange={(e) => setServings(Math.max(0.25, Number(e.target.value)))}
                      className="w-20 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                  <span>{Math.round(selectedFood.calories * servings)} kcal</span>
                  <span>
                    P {(selectedFood.protein * servings).toFixed(1)}g · C{' '}
                    {(selectedFood.carbs * servings).toFixed(1)}g · F{' '}
                    {(selectedFood.fat * servings).toFixed(1)}g
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogFood}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Log to {MEAL_SLOTS.find((s) => s.id === selectedSlot)?.label}
                </button>
              </div>
            )}
          </div>

          {/* Right: Meals Breakdown + Macro Chart */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)] mb-3">
                Macronutrient Intake vs. Target
              </h2>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={macroChartData} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 4 }}>
                    <XAxis type="number" stroke="#92969F" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" stroke="#92969F" fontSize={12} axisLine={false} tickLine={false} width={86} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#171A20',
                        border: '1px solid rgba(255,255,255,0.14)',
                        borderRadius: '10px',
                        color: '#F5F5F5',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="target" name="Target" fill="rgba(146,150,159,0.22)" radius={[0, 6, 6, 0]} barSize={14} />
                    <Bar dataKey="current" name="Logged" radius={[0, 6, 6, 0]} barSize={14}>
                      {macroChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-4">
              {MEAL_SLOTS.map((slot) => {
                const items = todayMeals.filter((m) => m.slot === slot.id);
                const slotCals = items.reduce((s, m) => s + m.calories, 0);
                return (
                  <div
                    key={slot.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">{slot.label}</h3>
                      <span className="font-mono text-xs font-semibold text-[#FF6B24] tabular-nums">
                        {slotCals} kcal
                      </span>
                    </div>
                    {items.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] py-2">
                        No items logged for {slot.label.toLowerCase()} yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {items.map((item) => (
                          <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                {item.foodName}{' '}
                                <span className="text-xs text-[var(--text-muted)] font-mono">
                                  × {item.servings}
                                </span>
                              </p>
                              <p className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                                P {item.protein}g · C {item.carbs}g · F {item.fat}g
                              </p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                                {item.calories} kcal
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteLoggedMeal(item.id)}
                                aria-label={`Remove ${item.foodName}`}
                                className="text-[var(--text-muted)] hover:text-red-400 p-1"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MEAL PLANS TAB */}
      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MEAL_PLAN_PRESETS.map((plan) => {
            const isActive = state.nutritionTargets.activePlanId === plan.id;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 space-y-4 bg-[var(--bg-card)] ${
                  isActive ? 'border-[#FF6B24]' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#FF6B24]">{plan.goal}</p>
                    <h2 className="text-xl font-bold text-[var(--text-primary)] mt-0.5">{plan.name}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyMealPlan(plan.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#FF6B24] hover:bg-[#FF8A45] text-white'
                    }`}
                  >
                    {isActive && <Check className="h-3.5 w-3.5" />}
                    {isActive ? 'Active Targets' : 'Apply Targets'}
                  </button>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{plan.summary}</p>

                <div className="grid grid-cols-4 gap-2 py-3 border-y border-[var(--border-subtle)] text-center font-mono tabular-nums">
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Calories</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{plan.calories}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Protein</p>
                    <p className="text-sm font-bold text-[#FF6B24]">{plan.protein}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Carbs</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{plan.carbs}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Fat</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{plan.fat}g</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  {MEAL_SLOTS.map((slot) => (
                    <div key={slot.id}>
                      <span className="font-semibold text-[var(--text-primary)]">{slot.label}: </span>
                      <span className="text-[var(--text-secondary)]">{plan.sampleMeals[slot.id].join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MEAL HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {mealsGroupedByDate.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center space-y-2">
              <Utensils className="h-7 w-7 text-[#FF6B24] mx-auto" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">No meal history recorded yet</p>
            </div>
          ) : (
            mealsGroupedByDate.map(([date, entries]) => {
              const dayCal = entries.reduce((s, e) => s + e.calories, 0);
              const dayPro = Math.round(entries.reduce((s, e) => s + e.protein, 0));
              const dayCarb = Math.round(entries.reduce((s, e) => s + e.carbs, 0));
              const dayFat = Math.round(entries.reduce((s, e) => s + e.fat, 0));

              return (
                <div
                  key={date}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <span className="font-mono text-sm font-bold text-[var(--text-primary)]">{date}</span>
                    <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      <strong className="text-[#FF6B24]">{dayCal} kcal</strong> · P {dayPro}g · C {dayCarb}g · F {dayFat}g
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-secondary)]"
                      >
                        <span className="truncate text-[var(--text-primary)]">
                          <span className="capitalize text-[var(--text-muted)] mr-1.5">{entry.slot}:</span>
                          {entry.foodName} ({entry.servings}×)
                        </span>
                        <span className="font-mono text-[var(--text-secondary)] shrink-0 ml-2">
                          {entry.calories} kcal
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
