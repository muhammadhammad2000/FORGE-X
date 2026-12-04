import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type {
  AppSettings,
  BodyMeasurementEntry,
  CoachMessageItem,
  CommunityPost,
  CompletedWorkout,
  DailyActivityLog,
  ForgeState,
  LoggedMealEntry,
  MealSlot,
  NavSection,
  NutritionTargets,
  ProgressPhoto,
  RoutineExercise,
  UserProfile,
  WorkoutRoutine,
} from '../types/fitness';
import { forgeStorage } from '../lib/supabase';
import { createInitialSeedState, getDateKey } from '../data/seedState';
import { EXERCISE_MAP } from '../data/exercises';
import { TRAINING_PROGRAMS } from '../data/workoutsAndPrograms';

interface ForgeContextValue {
  state: ForgeState;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  selectedExerciseId: string | null;
  openExerciseModal: (exerciseId: string) => void;
  closeExerciseModal: () => void;
  todayKey: string;
  todayActivity: DailyActivityLog;

  // Derived dynamic metrics
  derivedMetrics: {
    streakDays: number;
    workoutsThisWeek: number;
    totalWorkoutMinutesThisWeek: number;
    caloriesBurnedThisWeek: number;
    dailyWorkoutCompleted: boolean;
    todayVolumeKg: number;
    todayMealsTotals: { calories: number; protein: number; carbs: number; fat: number };
    weeklyCalendar: Array<{ dayLabel: string; dateKey: string; completed: boolean; isToday: boolean }>;
  };

  // Unit helpers
  formatWeight: (kg: number, decimals?: number) => string;
  toDisplayWeight: (kg: number) => number;
  fromDisplayWeight: (val: number) => number;
  weightUnit: 'kg' | 'lb';

  // Actions
  addSteps: (delta: number) => void;
  setSteps: (steps: number) => void;
  addWaterMl: (deltaMl: number) => void;
  toggleFavoriteExercise: (exerciseId: string) => void;
  addExerciseToRoutine: (routineId: string, exerciseId: string) => void;
  saveRoutine: (routine: WorkoutRoutine) => void;
  duplicateRoutine: (routineId: string) => void;
  deleteRoutine: (routineId: string) => void;
  logCompletedWorkout: (workout: CompletedWorkout) => void;
  startTrainingProgram: (programId: string) => void;
  updateNutritionTargets: (targets: NutritionTargets) => void;
  addLoggedMeal: (entry: Omit<LoggedMealEntry, 'id'>) => void;
  deleteLoggedMeal: (entryId: string) => void;
  addMeasurement: (entry: Omit<BodyMeasurementEntry, 'id'>) => void;
  addProgressPhoto: (photo: Omit<ProgressPhoto, 'id'>) => void;
  deleteProgressPhoto: (photoId: string) => void;
  addCommunityPost: (post: { title: string; body: string; type: CommunityPost['type']; metrics?: string }) => void;
  toggleLikePost: (postId: string) => void;
  addCommentToPost: (postId: string, text: string) => void;
  toggleJoinChallenge: (challengeId: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  appendCoachMessage: (msg: Omit<CoachMessageItem, 'id' | 'timestamp'>) => void;
  clearCoachHistory: () => void;
  resetDemoData: () => void;
}

const ForgeContext = createContext<ForgeContextValue | null>(null);

const KG_TO_LB = 2.20462;

function loadInitialState(): ForgeState {
  const saved = forgeStorage.loadState();
  if (saved && saved.profile && Array.isArray(saved.routines) && Array.isArray(saved.completedWorkouts)) {
    return saved;
  }
  return createInitialSeedState();
}

export const ForgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ForgeState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

  const todayKey = getDateKey(0);

  // Persist to localStorage on state changes
  useEffect(() => {
    forgeStorage.saveState(state);
  }, [state]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const todayActivity: DailyActivityLog = useMemo(() => {
    return (
      state.dailyActivity[todayKey] ?? {
        date: todayKey,
        steps: 0,
        stepGoal: 10000,
        waterMl: 0,
        waterGoalMl: 3200,
      }
    );
  }, [state.dailyActivity, todayKey]);

  const derivedMetrics = useMemo(() => {
    const workoutDateSet = new Set(state.completedWorkouts.map((w) => w.date));

    // Calculate consecutive training/activity streak (counting today or starting from yesterday if not trained yet today)
    let streakDays = 0;
    const startOffset = workoutDateSet.has(todayKey) || todayActivity.steps >= 5000 ? 0 : -1;
    for (let i = startOffset; i > -60; i--) {
      const k = getDateKey(i);
      const act = state.dailyActivity[k];
      if (workoutDateSet.has(k) || (act && act.steps >= 6000)) {
        streakDays++;
      } else {
        break;
      }
    }

    // Last 7 days window
    const last7Keys = new Set<string>();
    for (let i = 0; i < 7; i++) {
      last7Keys.add(getDateKey(-i));
    }

    const weekWorkouts = state.completedWorkouts.filter((w) => last7Keys.has(w.date));
    const workoutsThisWeek = weekWorkouts.length;
    const totalWorkoutMinutesThisWeek = weekWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0);
    const caloriesBurnedThisWeek = weekWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);

    const todayWorkouts = state.completedWorkouts.filter((w) => w.date === todayKey);
    const dailyWorkoutCompleted = todayWorkouts.length > 0;
    const todayVolumeKg = todayWorkouts.reduce((sum, w) => sum + w.totalVolumeKg, 0);

    const todayMeals = state.loggedMeals.filter((m) => m.date === todayKey);
    const todayMealsTotals = todayMeals.reduce(
      (acc, m) => ({
        calories: Math.round(acc.calories + m.calories),
        protein: Math.round((acc.protein + m.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + m.carbs) * 10) / 10,
        fat: Math.round((acc.fat + m.fat) * 10) / 10,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );

    // Current week Mon -> Sun calendar
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyCalendar = dayLabels.map((dayLabel, idx) => {
      const dateKey = getDateKey(diffToMonday + idx);
      return {
        dayLabel,
        dateKey,
        completed: workoutDateSet.has(dateKey),
        isToday: dateKey === todayKey,
      };
    });

    return {
      streakDays,
      workoutsThisWeek,
      totalWorkoutMinutesThisWeek,
      caloriesBurnedThisWeek,
      dailyWorkoutCompleted,
      todayVolumeKg,
      todayMealsTotals,
      weeklyCalendar,
    };
  }, [state.completedWorkouts, state.dailyActivity, state.loggedMeals, todayActivity.steps, todayKey]);

  const weightUnit = state.settings.unit;

  const toDisplayWeight = useCallback(
    (kg: number) => (weightUnit === 'lb' ? Math.round(kg * KG_TO_LB * 10) / 10 : Math.round(kg * 10) / 10),
    [weightUnit],
  );

  const fromDisplayWeight = useCallback(
    (val: number) => (weightUnit === 'lb' ? Math.round((val / KG_TO_LB) * 10) / 10 : Math.round(val * 10) / 10),
    [weightUnit],
  );

  const formatWeight = useCallback(
    (kg: number, decimals = 1) => {
      const converted = weightUnit === 'lb' ? kg * KG_TO_LB : kg;
      return `${converted.toFixed(decimals)} ${weightUnit}`;
    },
    [weightUnit],
  );

  const addSteps = useCallback(
    (delta: number) => {
      setState((prev) => {
        const cur = prev.dailyActivity[todayKey] ?? {
          date: todayKey,
          steps: 0,
          stepGoal: 10000,
          waterMl: 0,
          waterGoalMl: 3200,
        };
        return {
          ...prev,
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: { ...cur, steps: Math.max(0, cur.steps + delta) },
          },
        };
      });
    },
    [todayKey],
  );

  const setSteps = useCallback(
    (steps: number) => {
      setState((prev) => {
        const cur = prev.dailyActivity[todayKey] ?? {
          date: todayKey,
          steps: 0,
          stepGoal: 10000,
          waterMl: 0,
          waterGoalMl: 3200,
        };
        return {
          ...prev,
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: { ...cur, steps: Math.max(0, Math.round(steps)) },
          },
        };
      });
    },
    [todayKey],
  );

  const addWaterMl = useCallback(
    (deltaMl: number) => {
      setState((prev) => {
        const cur = prev.dailyActivity[todayKey] ?? {
          date: todayKey,
          steps: 0,
          stepGoal: 10000,
          waterMl: 0,
          waterGoalMl: 3200,
        };
        return {
          ...prev,
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: { ...cur, waterMl: Math.max(0, cur.waterMl + deltaMl) },
          },
        };
      });
    },
    [todayKey],
  );

  const toggleFavoriteExercise = useCallback((exerciseId: string) => {
    setState((prev) => {
      const exists = prev.favoriteExerciseIds.includes(exerciseId);
      return {
        ...prev,
        favoriteExerciseIds: exists
          ? prev.favoriteExerciseIds.filter((id) => id !== exerciseId)
          : [...prev.favoriteExerciseIds, exerciseId],
      };
    });
  }, []);

  const addExerciseToRoutine = useCallback((routineId: string, exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) => {
        if (r.id !== routineId) return r;
        const newItem: RoutineExercise = {
          id: `re-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          exerciseId,
          sets: 3,
          reps: 10,
          targetWeightKg: 20,
          restSeconds: 90,
        };
        return { ...r, exercises: [...r.exercises, newItem] };
      }),
    }));
  }, []);

  const saveRoutine = useCallback((routine: WorkoutRoutine) => {
    setState((prev) => {
      const exists = prev.routines.some((r) => r.id === routine.id);
      return {
        ...prev,
        routines: exists
          ? prev.routines.map((r) => (r.id === routine.id ? routine : r))
          : [routine, ...prev.routines],
      };
    });
  }, []);

  const duplicateRoutine = useCallback((routineId: string) => {
    setState((prev) => {
      const target = prev.routines.find((r) => r.id === routineId);
      if (!target) return prev;
      const copy: WorkoutRoutine = {
        ...target,
        id: `rtn-${Date.now()}`,
        name: `${target.name} (Copy)`,
        isTemplate: false,
        exercises: target.exercises.map((e, i) => ({ ...e, id: `re-${Date.now()}-${i}` })),
      };
      return { ...prev, routines: [copy, ...prev.routines] };
    });
  }, []);

  const deleteRoutine = useCallback((routineId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== routineId),
    }));
  }, []);

  const logCompletedWorkout = useCallback((workout: CompletedWorkout) => {
    setState((prev) => {
      // Automatically update personal records if any completed set exceeds existing PR weight
      const updatedPRs = [...prev.personalRecords];
      for (const exLog of workout.exercises) {
        for (const s of exLog.sets) {
          if (!s.completed || s.weightKg <= 0) continue;
          const existingIdx = updatedPRs.findIndex((pr) => pr.exerciseId === exLog.exerciseId);
          if (existingIdx === -1) {
            if (updatedPRs.length < 12) {
              updatedPRs.push({
                id: `pr-${Date.now()}-${exLog.exerciseId}`,
                exerciseId: exLog.exerciseId,
                exerciseName: exLog.exerciseName,
                weightKg: s.weightKg,
                reps: s.reps,
                date: workout.date,
              });
            }
          } else if (
            s.weightKg > updatedPRs[existingIdx].weightKg ||
            (s.weightKg === updatedPRs[existingIdx].weightKg && s.reps > updatedPRs[existingIdx].reps)
          ) {
            updatedPRs[existingIdx] = {
              ...updatedPRs[existingIdx],
              weightKg: s.weightKg,
              reps: s.reps,
              date: workout.date,
            };
          }
        }
      }

      // Advance active program session count & monthly volume challenge dynamically
      const updatedProgram = prev.activeProgram
        ? {
            ...prev.activeProgram,
            completedSessions: Math.min(
              prev.activeProgram.totalPlannedSessions,
              prev.activeProgram.completedSessions + 1,
            ),
          }
        : null;

      const updatedChallenges = prev.challenges.map((ch) => {
        if (ch.id === 'ch-1' && ch.joined) {
          return { ...ch, currentProgress: ch.currentProgress + Math.round(workout.totalVolumeKg) };
        }
        if (ch.id === 'ch-3' && ch.joined) {
          return { ...ch, currentProgress: ch.currentProgress + 1 };
        }
        return ch;
      });

      return {
        ...prev,
        completedWorkouts: [workout, ...prev.completedWorkouts],
        personalRecords: updatedPRs,
        activeProgram: updatedProgram,
        challenges: updatedChallenges,
      };
    });
  }, []);

  const startTrainingProgram = useCallback(
    (programId: string) => {
      const program = TRAINING_PROGRAMS.find((p) => p.id === programId);
      if (!program) return;

      setState((prev) => {
        // Also generate matching workout routines from program training days if not already created
        const trainingDays = program.schedule.filter((d) => !d.isRest && d.exerciseIds.length > 0);
        const createdRoutines: WorkoutRoutine[] = trainingDays.map((day, idx) => ({
          id: `prog-rtn-${program.id}-${idx}`,
          name: `${program.name}: ${day.title}`,
          description: `${day.day} · Focus: ${day.focus}`,
          days: [day.day.slice(0, 3)],
          categoryTag: program.goal,
          exercises: day.exerciseIds.map((exId, eIdx) => {
            const ex = EXERCISE_MAP[exId];
            return {
              id: `pre-${program.id}-${idx}-${eIdx}`,
              exerciseId: exId,
              sets: 3,
              reps: ex?.category === 'Abs' ? 12 : 10,
              targetWeightKg: ex?.equipment === 'Bodyweight' ? 0 : 40,
              restSeconds: 90,
            };
          }),
        }));

        const filteredExisting = prev.routines.filter((r) => !r.id.startsWith(`prog-rtn-${program.id}-`));

        return {
          ...prev,
          activeProgram: {
            programId: program.id,
            startedDate: todayKey,
            completedSessions: 0,
            totalPlannedSessions: program.durationWeeks * program.daysPerWeek,
          },
          routines: [...createdRoutines, ...filteredExisting],
        };
      });
    },
    [todayKey],
  );

  const updateNutritionTargets = useCallback((targets: NutritionTargets) => {
    setState((prev) => ({ ...prev, nutritionTargets: targets }));
  }, []);

  const addLoggedMeal = useCallback((entry: Omit<LoggedMealEntry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      loggedMeals: [
        { ...entry, id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
        ...prev.loggedMeals,
      ],
    }));
  }, []);

  const deleteLoggedMeal = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      loggedMeals: prev.loggedMeals.filter((m) => m.id !== entryId),
    }));
  }, []);

  const addMeasurement = useCallback((entry: Omit<BodyMeasurementEntry, 'id'>) => {
    setState((prev) => {
      const nextEntry: BodyMeasurementEntry = {
        ...entry,
        id: `meas-${Date.now()}`,
      };
      const sorted = [...prev.measurements.filter((m) => m.date !== entry.date), nextEntry].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
      return {
        ...prev,
        measurements: sorted,
        profile: { ...prev.profile, weightKg: entry.weightKg },
      };
    });
  }, []);

  const addProgressPhoto = useCallback((photo: Omit<ProgressPhoto, 'id'>) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: [{ ...photo, id: `photo-${Date.now()}` }, ...prev.progressPhotos],
    }));
  }, []);

  const deleteProgressPhoto = useCallback((photoId: string) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: prev.progressPhotos.filter((p) => p.id !== photoId),
    }));
  }, []);

  const addCommunityPost = useCallback(
    (post: { title: string; body: string; type: CommunityPost['type']; metrics?: string }) => {
      setState((prev) => {
        const initials = prev.profile.name
          .split(' ')
          .map((s) => s[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        const newPost: CommunityPost = {
          id: `post-${Date.now()}`,
          authorName: prev.profile.name,
          authorRole: `${prev.profile.experience} · ${prev.profile.fitnessGoal}`,
          authorInitials: initials || 'FX',
          authorAvatar: prev.profile.avatar,
          type: post.type,
          timestamp: 'Just now',
          title: post.title,
          body: post.body,
          metrics: post.metrics,
          likes: 0,
          likedByMe: false,
          comments: [],
        };
        return { ...prev, communityPosts: [newPost, ...prev.communityPosts] };
      });
    },
    [],
  );

  const toggleLikePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p,
      ),
    }));
  }, []);

  const addCommentToPost = useCallback((postId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `cmt-${Date.now()}`,
                  author: prev.profile.name,
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : p,
      ),
    }));
  }, []);

  const toggleJoinChallenge = useCallback((challengeId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) =>
        c.id === challengeId
          ? { ...c, joined: !c.joined, participants: c.joined ? c.participants - 1 : c.participants + 1 }
          : c,
      ),
    }));
  }, []);

  const updateProfile = useCallback((profile: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profile },
    }));
  }, []);

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...settings,
        notifications: {
          ...prev.settings.notifications,
          ...(settings.notifications ?? {}),
        },
        privacy: {
          ...prev.settings.privacy,
          ...(settings.privacy ?? {}),
        },
      },
    }));
  }, []);

  const appendCoachMessage = useCallback((msg: Omit<CoachMessageItem, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setState((prev) => ({
      ...prev,
      coachMessages: [
        ...prev.coachMessages,
        {
          ...msg,
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp,
        },
      ],
    }));
  }, []);

  const clearCoachHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      coachMessages: [
        {
          id: `msg-reset-${Date.now()}`,
          role: 'assistant',
          content: 'Conversation cleared. Ask me anything about training splits, form cues, recovery, or nutrition.',
          timestamp: 'Now',
        },
      ],
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    forgeStorage.clearState();
    setState(createInitialSeedState());
  }, []);

  const openExerciseModal = useCallback((exerciseId: string) => {
    setSelectedExerciseId(exerciseId);
  }, []);

  const closeExerciseModal = useCallback(() => {
    setSelectedExerciseId(null);
  }, []);

  const value: ForgeContextValue = {
    state,
    activeSection,
    setActiveSection,
    selectedExerciseId,
    openExerciseModal,
    closeExerciseModal,
    todayKey,
    todayActivity,
    derivedMetrics,
    formatWeight,
    toDisplayWeight,
    fromDisplayWeight,
    weightUnit,
    addSteps,
    setSteps,
    addWaterMl,
    toggleFavoriteExercise,
    addExerciseToRoutine,
    saveRoutine,
    duplicateRoutine,
    deleteRoutine,
    logCompletedWorkout,
    startTrainingProgram,
    updateNutritionTargets,
    addLoggedMeal,
    deleteLoggedMeal,
    addMeasurement,
    addProgressPhoto,
    deleteProgressPhoto,
    addCommunityPost,
    toggleLikePost,
    addCommentToPost,
    toggleJoinChallenge,
    updateProfile,
    updateSettings,
    appendCoachMessage,
    clearCoachHistory,
    resetDemoData,
  };

  return <ForgeContext.Provider value={value}>{children}</ForgeContext.Provider>;
};

export function useForge(): ForgeContextValue {
  const ctx = useContext(ForgeContext);
  if (!ctx) {
    throw new Error('useForge must be used within ForgeProvider');
  }
  return ctx;
}

export type { MealSlot };
