import React, { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ForgeProvider, useForge } from './context/ForgeContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardSection } from './components/dashboard/DashboardSection';
import { ExerciseDetailModal } from './components/shared/ExerciseDetailModal';

const WorkoutStudioSection = lazy(() =>
  import('./components/workouts/WorkoutStudioSection').then((m) => ({ default: m.WorkoutStudioSection })),
);
const MuscleExplorerSection = lazy(() =>
  import('./components/anatomy/MuscleExplorerSection').then((m) => ({ default: m.MuscleExplorerSection })),
);
const ExerciseLibrarySection = lazy(() =>
  import('./components/exercises/ExerciseLibrarySection').then((m) => ({ default: m.ExerciseLibrarySection })),
);
const TrainingProgramsSection = lazy(() =>
  import('./components/programs/TrainingProgramsSection').then((m) => ({ default: m.TrainingProgramsSection })),
);
const NutritionSection = lazy(() =>
  import('./components/nutrition/NutritionSection').then((m) => ({ default: m.NutritionSection })),
);
const ProgressTrackerSection = lazy(() =>
  import('./components/progress/ProgressTrackerSection').then((m) => ({ default: m.ProgressTrackerSection })),
);
const AICoachSection = lazy(() =>
  import('./components/coach/AICoachSection').then((m) => ({ default: m.AICoachSection })),
);
const CommunitySection = lazy(() =>
  import('./components/community/CommunitySection').then((m) => ({ default: m.CommunitySection })),
);
const ProfileSettingsSection = lazy(() =>
  import('./components/profile/ProfileSettingsSection').then((m) => ({ default: m.ProfileSettingsSection })),
);

const SectionSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-9 w-64 rounded-xl bg-[var(--bg-card)]" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-36 rounded-2xl bg-[var(--bg-card)]" />
      <div className="h-36 rounded-2xl bg-[var(--bg-card)]" />
      <div className="h-36 rounded-2xl bg-[var(--bg-card)]" />
    </div>
    <div className="h-72 rounded-2xl bg-[var(--bg-card)]" />
  </div>
);

const ActiveSectionRouter: React.FC = () => {
  const { activeSection } = useForge();

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardSection />;
      case 'workouts':
        return <WorkoutStudioSection />;
      case 'anatomy':
        return <MuscleExplorerSection />;
      case 'exercises':
        return <ExerciseLibrarySection />;
      case 'programs':
        return <TrainingProgramsSection />;
      case 'nutrition':
        return <NutritionSection />;
      case 'progress':
        return <ProgressTrackerSection />;
      case 'coach':
        return <AICoachSection />;
      case 'community':
        return <CommunitySection />;
      case 'profile':
        return <ProfileSettingsSection />;
    }
  };

  return (
    <AppShell>
      <Suspense fallback={<SectionSkeleton />}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      </Suspense>
      <ExerciseDetailModal />
    </AppShell>
  );
};

export default function App() {
  return (
    <ForgeProvider>
      <ActiveSectionRouter />
    </ForgeProvider>
  );
}
