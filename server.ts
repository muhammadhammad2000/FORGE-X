import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

interface CoachMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface CoachUserContext {
  name?: string;
  goal?: string;
  experience?: string;
  weight?: number;
  unit?: string;
  streak?: number;
  activeProgram?: string;
  recentWorkoutCount?: number;
  dailyCalorieTarget?: number;
  todayCalories?: number;
  todayProtein?: number;
}

function buildSystemInstruction(ctx: CoachUserContext): string {
  const unit = ctx.unit === 'lb' ? 'lb' : 'kg';
  const lines = [
    'You are the FORGE X Performance Coach, an evidence-based strength, conditioning, hypertrophy, and general fitness educator.',
    'Style: concise, structured, direct, and actionable. Use short bullet lists and clear numbers (sets, reps, RPE/RIR, rest periods).',
    'Safety: never give medical diagnoses, prescribe treatment for acute pain/injury, or present calorie/macro estimates as clinical prescriptions. Recommend consulting a licensed healthcare professional for pain or medical conditions.',
    'Athlete profile context:',
    `- Name: ${ctx.name || 'Athlete'}`,
    `- Goal: ${ctx.goal || 'Strength & Hypertrophy'}`,
    `- Experience: ${ctx.experience || 'Intermediate'}`,
    ctx.weight ? `- Bodyweight: ${ctx.weight} ${unit}` : null,
    ctx.activeProgram ? `- Active Program: ${ctx.activeProgram}` : null,
    typeof ctx.streak === 'number' ? `- Current Streak: ${ctx.streak} days` : null,
    typeof ctx.recentWorkoutCount === 'number' ? `- Logged Workouts: ${ctx.recentWorkoutCount}` : null,
    typeof ctx.dailyCalorieTarget === 'number'
      ? `- Nutrition Today: ${ctx.todayCalories ?? 0} / ${ctx.dailyCalorieTarget} kcal (${ctx.todayProtein ?? 0}g protein)`
      : null,
  ].filter(Boolean);

  return lines.join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'forge-x' });
  });

  app.get('/api/coach/status', (_req: Request, res: Response) => {
    res.json({
      liveAvailable: hasValidGeminiKey(),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/coach', async (req: Request, res: Response) => {
    if (!hasValidGeminiKey()) {
      res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error: 'Live AI coaching is unavailable because GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const body = req.body as { messages?: unknown; userContext?: CoachUserContext };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'A non-empty messages array is required.' });
      return;
    }

    const sanitizedMessages: CoachMessage[] = body.messages
      .slice(-16)
      .filter(
        (m): m is CoachMessage =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as CoachMessage).role === 'user' || (m as CoachMessage).role === 'assistant') &&
          typeof (m as CoachMessage).content === 'string' &&
          (m as CoachMessage).content.trim().length > 0,
      )
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 2500),
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'No valid messages supplied.' });
      return;
    }

    const userContext: CoachUserContext =
      body.userContext && typeof body.userContext === 'object' ? body.userContext : {};

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents = sanitizedMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(userContext),
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI coach returned an empty response. Please try again.' });
        return;
      }

      res.json({
        reply,
        mode: 'live',
        model: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : 'Unable to reach the AI coach service.';
      console.error('[FORGE X /api/coach error]', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FORGE X server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FORGE X server:', err);
  process.exit(1);
});
