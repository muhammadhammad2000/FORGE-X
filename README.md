# FORGE X — Build Your Stronger Self

FORGE X is a full-featured interactive fitness ecosystem built with React, TypeScript, Vite, Tailwind CSS, Three.js, Recharts, and Motion.

## Core Modules

- **Dashboard**: Dynamic fitness overview synced to logged workouts, daily steps, hydration, streaks, weekly calendar, PRs, and bodyweight analytics.
- **Workout Studio**: Custom routine builder, 10 ready-to-run templates (Push, Pull, Legs, Upper, Lower, Full Body, Chest & Triceps, Back & Biceps, Shoulders, Abs & Core), live workout session runner with set completion, rest timer, volume calculations, and completion summary.
- **3D Muscle Explorer**: Interactive WebGL / Three.js segmented human muscular anatomy model with front/back camera presets, 360-degree orbit, zoom, hover/click raycasting across 17 muscle groups, exercise recommendations, and an automatic 2D anatomical fallback when WebGL is unavailable.
- **Exercise Library**: 56 categorized exercises with search, category, equipment, and difficulty filters, favourites, biomechanics detail modals, and one-click add-to-workout actions.
- **Training Programs**: 8 structured multi-week training splits with weekly schedules, training/rest day breakdowns, and active plan enrollment.
- **Nutrition & Diet Planner**: Daily calorie and macro targets, hydration tracking, meal logging (breakfast, lunch, dinner, snacks), searchable food database with custom serving quantities, goal-based meal plans, and macro charts.
- **Progress Tracker**: Bodyweight and 5-site tape measurement logging, interactive strength & volume charts, weekly/monthly filters, local progress photo comparison, and personal achievement timeline.
- **AI Fitness Coach**: Server-side Gemini coaching via `/api/coach` on Vercel/Node (keeping `GEMINI_API_KEY` off the browser), with an automatic, clearly labelled static fallback Knowledge Mode on GitHub Pages or when no server API key is configured.
- **Community & Profile**: Local demo community feed, likes/comments, challenges, leaderboard, and full athlete profile + theme + unit (kg/lb) settings persisted in `localStorage`.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs on `http://localhost:3000`.

## Dual Deployment (Vercel + GitHub Pages)

`vite.config.ts` automatically selects the right base path depending on the target environment:

- **Vercel / Default (`npm run build`)**: Uses root base path `/`, serves `/api/coach` and `/api/coach/status` serverless functions with `GEMINI_API_KEY`.
- **GitHub Pages (`npm run build:gh-pages`)**: Uses `/FORGE-X/` base path, resolves all generated studio imagery through `import.meta.env.BASE_URL`, emits `dist/404.html` and `dist/.nojekyll`, and switches AI Coach cleanly to static Demo Knowledge Mode.

### Deploy to Vercel (Full-Stack with Live AI Coach)

1. Push the repository to `github.com/muhammadhammad2000/FORGE-X`.
2. In Vercel, click **Add New Project** and import `muhammadhammad2000/FORGE-X`.
3. Keep the detected **Vite** settings (`npm run build`, output directory `dist` — configured in `vercel.json`).
4. In **Project Settings -> Environment Variables**, add `GEMINI_API_KEY` (server-side only, never prefixed with `VITE_`).
5. Click **Deploy** — FORGE X serves at your Vercel root domain with live `/api/coach` endpoints.

### Deploy to GitHub Pages (`https://muhammadhammad2000.github.io/FORGE-X/`)

1. Push the repository to the `main` branch of `muhammadhammad2000/FORGE-X`.
2. In GitHub, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. Push to `main` (or trigger **Actions -> Deploy FORGE X to GitHub Pages -> Run workflow**).
5. Your static site deploys to `https://muhammadhammad2000.github.io/FORGE-X/` with all 10 sections, assets, and the 3D Muscle Explorer working under `/FORGE-X/`.
