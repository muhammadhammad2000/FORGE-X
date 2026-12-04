export type NavSection =
  | 'dashboard'
  | 'workouts'
  | 'anatomy'
  | 'exercises'
  | 'programs'
  | 'nutrition'
  | 'progress'
  | 'coach'
  | 'community'
  | 'profile';

export type MuscleGroupId =
  | 'chest'
  | 'front-deltoids'
  | 'side-deltoids'
  | 'rear-deltoids'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'upper-back'
  | 'lats'
  | 'traps'
  | 'lower-back'
  | 'abs'
  | 'obliques'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves';

export type ExerciseCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Abs'
  | 'Cardio'
  | 'Full Body';

export type EquipmentType =
  | 'Barbell'
  | 'Dumbbell'
  | 'Cable'
  | 'Machine'
  | 'Bodyweight'
  | 'Kettlebell'
  | 'Pull-up Bar'
  | 'Resistance Band';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscle: MuscleGroupId;
  secondaryMuscles: MuscleGroupId[];
  equipment: EquipmentType;
  difficulty: Difficulty;
  image: string;
  instructions: string[];
  setsReps: string;
  commonMistakes: string[];
  safetyTips: string[];
  caloriesPerSet: number;
}

export interface MuscleGroupInfo {
  id: MuscleGroupId;
  name: string;
  scientificName: string;
  region: 'Upper Body' | 'Core' | 'Lower Body';
  defaultView: 'front' | 'back';
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  description: string;
  biomechanicalRole: string;
  workoutRecommendations: string[];
}

export interface RoutineExercise {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
  targetWeightKg: number;
  restSeconds: number;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  description: string;
  days: string[];
  exercises: RoutineExercise[];
  isTemplate?: boolean;
  categoryTag: string;
}

export interface CompletedSetLog {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: CompletedSetLog[];
}

export interface CompletedWorkout {
  id: string;
  routineId: string;
  routineName: string;
  date: string; // YYYY-MM-DD
  startedAt: string;
  durationMinutes: number;
  totalVolumeKg: number;
  caloriesBurned: number;
  completedSets: number;
  totalSets: number;
  exercises: CompletedExerciseLog[];
  notes?: string;
}

export interface ProgramDay {
  day: string;
  title: string;
  isRest: boolean;
  exerciseIds: string[];
  focus: string;
}

export interface TrainingProgram {
  id: string;
  name: string;
  tagline: string;
  durationWeeks: number;
  daysPerWeek: number;
  difficulty: Difficulty;
  goal: string;
  image: string;
  description: string;
  schedule: ProgramDay[];
}

export interface ActiveProgramEnrollment {
  programId: string;
  startedDate: string;
  completedSessions: number;
  totalPlannedSessions: number;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface FoodItem {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: 'Protein' | 'Carbs' | 'Fats' | 'Produce' | 'Dairy' | 'Supplements';
}

export interface LoggedMealEntry {
  id: string;
  date: string; // YYYY-MM-DD
  slot: MealSlot;
  foodId: string;
  foodName: string;
  servings: number;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MealPlanPreset {
  id: string;
  name: string;
  goal: 'Muscle Gain' | 'Fat Loss' | 'Maintenance' | 'General Fitness';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  summary: string;
  sampleMeals: Record<MealSlot, string[]>;
}

export interface BodyMeasurementEntry {
  id: string;
  date: string;
  weightKg: number;
  chestCm: number;
  waistCm: number;
  armsCm: number;
  thighsCm: number;
  shouldersCm: number;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  label: string;
  weightKg: number;
  dataUrl: string;
  notes: string;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  date: string;
}

export interface CommunityComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRole: string;
  authorInitials: string;
  authorAvatar?: string;
  type: 'workout' | 'progress' | 'achievement';
  timestamp: string;
  title: string;
  body: string;
  metrics?: string;
  likes: number;
  likedByMe: boolean;
  comments: CommunityComment[];
}

export interface CommunityChallenge {
  id: string;
  title: string;
  timeframe: string;
  targetLabel: string;
  currentProgress: number;
  targetValue: number;
  unit: string;
  participants: number;
  joined: boolean;
}

export interface UserProfile {
  name: string;
  avatar: string;
  age: number;
  heightCm: number;
  weightKg: number;
  fitnessGoal: 'Muscle Gain' | 'Fat Loss' | 'Strength' | 'Athletic Performance' | 'General Fitness';
  experience: Difficulty;
  preferredDays: string[];
  availableEquipment: EquipmentType[];
}

export interface AppSettings {
  theme: 'dark' | 'light';
  unit: 'kg' | 'lb';
  notifications: {
    workoutReminders: boolean;
    hydrationAlerts: boolean;
    weeklySummary: boolean;
  };
  privacy: {
    showOnLeaderboard: boolean;
    shareWorkoutStats: boolean;
  };
}

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  activePlanId: string;
}

export interface DailyActivityLog {
  date: string;
  steps: number;
  stepGoal: number;
  waterMl: number;
  waterGoalMl: number;
}

export interface CoachMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'live' | 'demo';
}

export interface ForgeState {
  profile: UserProfile;
  settings: AppSettings;
  routines: WorkoutRoutine[];
  completedWorkouts: CompletedWorkout[];
  favoriteExerciseIds: string[];
  activeProgram: ActiveProgramEnrollment | null;
  nutritionTargets: NutritionTargets;
  loggedMeals: LoggedMealEntry[];
  dailyActivity: Record<string, DailyActivityLog>;
  measurements: BodyMeasurementEntry[];
  progressPhotos: ProgressPhoto[];
  personalRecords: PersonalRecord[];
  communityPosts: CommunityPost[];
  challenges: CommunityChallenge[];
  coachMessages: CoachMessageItem[];
}
