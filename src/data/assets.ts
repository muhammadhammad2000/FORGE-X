import type { ExerciseCategory } from '../types/fitness';

/**
 * Resolves a local project asset path against Vite's environment-aware BASE_URL
 * ('/' on Vercel/local dev, '/FORGE-X/' on GitHub Pages) while leaving data URLs
 * and absolute http(s) URLs untouched.
 */
export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return '';
  if (
    assetPath.startsWith('data:') ||
    assetPath.startsWith('blob:') ||
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://')
  ) {
    return assetPath;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  // Avoid double-prefixing if already prefixed with base
  if (normalizedBase !== '/' && assetPath.startsWith(normalizedBase)) {
    return assetPath;
  }

  const trimmedPath = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${trimmedPath}`;
}

export const APP_IMAGES = {
  heroAthlete: resolveAssetUrl('src/assets/images/hero_dashboard_athlete_1796412699101.jpg'),
  chestPress: resolveAssetUrl('src/assets/images/exercise_chest_press_1796412697226.jpg'),
  backPull: resolveAssetUrl('src/assets/images/exercise_back_pull_1796412698890.jpg'),
  lowerSquat: resolveAssetUrl('src/assets/images/exercise_lower_squat_1796412699355.jpg'),
  coreConditioning: resolveAssetUrl('src/assets/images/exercise_core_conditioning_1796412698833.jpg'),
  userAvatar: resolveAssetUrl('src/assets/images/avatar_athlete_profile_1796412699188.jpg'),
} as const;

export function getCategoryImage(category: ExerciseCategory): string {
  switch (category) {
    case 'Chest':
    case 'Shoulders':
      return APP_IMAGES.chestPress;
    case 'Back':
    case 'Arms':
      return APP_IMAGES.backPull;
    case 'Legs':
    case 'Full Body':
      return APP_IMAGES.lowerSquat;
    case 'Abs':
    case 'Cardio':
      return APP_IMAGES.coreConditioning;
  }
}
