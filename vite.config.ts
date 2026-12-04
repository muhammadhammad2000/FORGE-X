import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const isGitHubPages =
    process.env.GITHUB_PAGES === 'true' ||
    process.env.VITE_DEPLOY_TARGET === 'github-pages';

  // Automatic base path: '/FORGE-X/' for GitHub Pages, '/' for Vercel & local dev
  const base = process.env.VITE_BASE_PATH || (isGitHubPages ? '/FORGE-X/' : '/');

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so generated image assets resolve in both
      // Vercel ('/') and GitHub Pages ('/FORGE-X/') production builds.
      // Also writes dist/404.html & dist/.nojekyll for GitHub Pages SPA routing.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          if (isGitHubPages && fs.existsSync(path.join(distDir, 'index.html'))) {
            fs.copyFileSync(
              path.join(distDir, 'index.html'),
              path.join(distDir, '404.html'),
            );
            fs.writeFileSync(path.join(distDir, '.nojekyll'), '');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
