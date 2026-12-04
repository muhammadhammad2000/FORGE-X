import { GoogleGenAI } from '@google/genai';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status(code: number): VercelResponseLike;
  json(payload: unknown): void;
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

function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

function buildSystemInstruction(ctx: CoachUserContext): string {
  const unit = ctx.unit === 'lb' ? 'lb' : 'kg';
  return [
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
  ]
    .filter(Boolean)
    .join('\n');
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method === 'GET') {
    res.status(200).json({
      liveAvailable: hasValidGeminiKey(),
      model: 'gemini-4-hydrogen',
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!hasValidGeminiKey()) {
    res.status(503).json({
      code: 'AI_NOT_CONFIGURED',
      error: 'Live AI coaching requires GEMINI_API_KEY in Vercel server environment variables.',
    });
    return;
  }

  const parsedBody =
    typeof req.body === 'string'
      ? (() => {
          try {
            return JSON.parse(req.body) as { messages?: unknown; userContext?: CoachUserContext };
          } catch {
            return undefined;
          }
        })()
      : (req.body as { messages?: unknown; userContext?: CoachUserContext } | undefined);

  if (!Array.isArray(parsedBody?.messages) || parsedBody.messages.length === 0) {
    res.status(400).json({ error: 'A non-empty messages array is required.' });
    return;
  }

  const sanitized: CoachMessage[] = parsedBody.messages
    .slice(-16)
    .filter(
      (m): m is CoachMessage =>
        Boolean(m) &&
        typeof m === 'object' &&
        ((m as CoachMessage).role === 'user' || (m as CoachMessage).role === 'assistant') &&
        typeof (m as CoachMessage).content === 'string' &&
        (m as CoachMessage).content.trim().length > 0,
    )
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 2500) }));

  if (sanitized.length === 0) {
    res.status(400).json({ error: 'No valid messages supplied.' });
    return;
  }

  const userContext: CoachUserContext =
    parsedBody.userContext && typeof parsedBody.userContext === 'object'
      ? parsedBody.userContext
      : {};

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: sanitized.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      config: {
        systemInstruction: buildSystemInstruction(userContext),
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The AI coach returned an empty response. Please try again.' });
      return;
    }

    res.status(200).json({
      reply,
      mode: 'live',
      model: 'gemini-4-hydrogen',
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'Upstream AI error';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
}
