import React, { useState } from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  Scan,
  BookOpen,
  CalendarRange,
  Utensils,
  TrendingUp,
  Bot,
  Users,
  Settings,
  Menu,
  X,
  Flame,
} from 'lucide-react';
import type { NavSection } from '../../types/fitness';
import { useForge } from '../../context/ForgeContext';
import { SafeImage } from '../shared/SafeImage';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'workouts', label: 'Workout Studio', shortLabel: 'Workouts', icon: Dumbbell },
  { id: 'anatomy', label: '3D Muscle Explorer', shortLabel: 'Anatomy', icon: Scan },
  { id: 'exercises', label: 'Exercise Library', shortLabel: 'Exercises', icon: BookOpen },
  { id: 'programs', label: 'Training Programs', shortLabel: 'Programs', icon: CalendarRange },
  { id: 'nutrition', label: 'Nutrition & Diet', shortLabel: 'Nutrition', icon: Utensils },
  { id: 'progress', label: 'Progress Tracker', shortLabel: 'Progress', icon: TrendingUp },
  { id: 'coach', label: 'AI Fitness Coach', shortLabel: 'Coach', icon: Bot },
  { id: 'community', label: 'Community', shortLabel: 'Social', icon: Users },
  { id: 'profile', label: 'Profile & Settings', shortLabel: 'Profile', icon: Settings },
];

const MOBILE_PRIMARY_TABS: NavSection[] = ['dashboard', 'workouts', 'anatomy', 'nutrition', 'coach'];

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { activeSection, setActiveSection, state, derivedMetrics } = useForge();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const handleNavigate = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] sticky top-0 h-screen">
        <div className="px-6 py-6 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="text-left group focus-visible:outline-none"
          >
            <div className="font-display text-xl font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              FORGE <span className="text-[#FF6B24]">X</span>
            </div>
            <p className="text-[11px] tracking-[0.14em] text-[var(--text-muted)] mt-1">
              Build your stronger self.
            </p>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#FF6B24] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg-card)] transition-colors text-left"
          >
            <SafeImage
              src={state.profile.avatar}
              alt={state.profile.name}
              className="h-10 w-10 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {state.profile.name}
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {state.profile.experience} · {derivedMetrics.streakDays}d streak
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean 3-zone Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]/95 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden font-display font-extrabold tracking-tight whitespace-nowrap shrink-0">
                FORGE <span className="text-[#FF6B24]">X</span>
              </span>
              <span className="lg:hidden text-[var(--text-muted)]" aria-hidden="true">/</span>
              <span className="font-display font-semibold text-[var(--text-primary)] truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-[var(--text-muted)] tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-[#FF6B24]" />
              {derivedMetrics.streakDays}-day streak
            </span>
            <span aria-hidden="true">·</span>
            <span>{derivedMetrics.workoutsThisWeek} workouts this week</span>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('workouts')}
              className="px-4 py-2 rounded-lg bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Start Workout
            </button>
          </div>
        </header>

        {/* Active Section Viewport */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Over Full Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-[var(--border-subtle)]">
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight">
                  FORGE <span className="text-[#FF6B24]">X</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">Build your stronger self.</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#FF6B24] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Compact Mobile Bottom Tab Bar (under 15% viewport height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)] grid grid-cols-5 px-1"
      >
        {MOBILE_PRIMARY_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[#FF6B24]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
