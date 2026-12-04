import type { ForgeState } from '../types/fitness';

export const STORAGE_KEY = 'forge_x_state_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

/**
 * Supabase-ready client configuration & storage adapter.
 * Uses localStorage out of the box for instant persistent demo operation,
 * and exposes clean async boundaries ready to wire into Supabase Auth + Postgres tables
 * (profiles, workout_routines, workout_logs, meal_logs, body_metrics) once env vars are provided.
 */
export function getSupabaseConfig(): SupabaseConfig {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}

export interface ForgePersistenceAdapter {
  readonly mode: 'local' | 'supabase-ready';
  loadState(): ForgeState | null;
  saveState(state: ForgeState): void;
  clearState(): void;
}

export const forgeStorage: ForgePersistenceAdapter = {
  mode: getSupabaseConfig().isConfigured ? 'supabase-ready' : 'local',

  loadState(): ForgeState | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as ForgeState;
    } catch {
      return null;
    }
  },

  saveState(state: ForgeState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded gracefully (e.g. very large local progress photos)
    }
  },

  clearState(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  },
};
