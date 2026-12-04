import React, { useEffect, useRef, useState } from 'react';
import { Send, Bot, Trash2, AlertCircle, Info, User } from 'lucide-react';
import { useForge } from '../../context/ForgeContext';
import { TRAINING_PROGRAMS } from '../../data/workoutsAndPrograms';

const QUICK_PROMPTS = [
  'Review my current training progress and suggest my next focus',
  'Build a 4-day Upper/Lower workout split for hypertrophy',
  'Give me exact form cues for Barbell Bench Press and Romanian Deadlift',
  'How should I structure sleep, mobility, and recovery after heavy leg day?',
  'Explain how to pace protein intake around workouts for my goal',
];

function buildPredefinedDemoReply(
  query: string,
  ctx: {
    name: string;
    goal: string;
    experience: string;
    workoutsThisWeek: number;
    streak: number;
    calories: number;
    targetCalories: number;
    protein: number;
    targetProtein: number;
  },
): string {
  const q = query.toLowerCase();
  const header = '[Demo Knowledge Base — No server GEMINI_API_KEY configured]\n\n';

  if (q.includes('progress') || q.includes('review') || q.includes('streak')) {
    return (
      header +
      `Snapshot for ${ctx.name} (${ctx.experience} · ${ctx.goal}):\n` +
      `• Weekly Consistency: ${ctx.workoutsThisWeek} workouts logged over the past 7 days (${ctx.streak}-day active streak).\n` +
      `• Today's Fuel: ${ctx.calories} / ${ctx.targetCalories} kcal and ${Math.round(ctx.protein)}g / ${ctx.targetProtein}g protein.\n` +
      `• Recommended Focus: Keep adding 2.5 kg or 1 rep on your primary compound lifts while hitting at least 1.8–2.0 g/kg protein daily.`
    );
  }

  if (q.includes('routine') || q.includes('split') || q.includes('program') || q.includes('workout')) {
    return (
      header +
      `Recommended 4-Day Upper / Lower Hypertrophy Structure:\n` +
      `• Mon (Upper A): Incline Dumbbell Press 4×8, Weighted Pull-Up 4×8, Chest-Supported Row 3×10, Lateral Raise 4×15, Cable Pushdown 3×12.\n` +
      `• Tue (Lower A): High-Bar Back Squat 4×6, Romanian Deadlift 4×8, Leg Extension 3×14, Standing Calf Raise 4×15, Cable Crunch 3×15.\n` +
      `• Thu (Upper B): Overhead Barbell Press 4×6, Neutral Lat Pulldown 4×10, Cable Fly 3×14, Face Pull 3×18, EZ-Bar Curl 3×10.\n` +
      `• Fri (Lower B): Trap Bar Deadlift 4×6, Bulgarian Split Squat 3×10/leg, Barbell Hip Thrust 4×10, Seated Leg Curl 3×12.\n` +
      `You can enroll in the Upper / Lower Split directly in Training Programs.`
    );
  }

  if (q.includes('nutrition') || q.includes('protein') || q.includes('macro') || q.includes('diet') || q.includes('calorie')) {
    return (
      header +
      `General Sports Nutrition Guidelines (Educational Reference):\n` +
      `• Distribute your ${ctx.targetProtein}g daily protein target across 3–5 meals (roughly 35–45g per meal).\n` +
      `• Place 30–40% of daily carbohydrates within 2 hours before and after resistance training to support session output.\n` +
      `• Aim for 3.0+ liters of daily hydration and electrolytes on high-sweat days.\n` +
      `Note: These are general fitness estimates, not medical dietary prescriptions.`
    );
  }

  if (q.includes('recover') || q.includes('sleep') || q.includes('sore') || q.includes('rest')) {
    return (
      header +
      `Evidence-Based Recovery Protocol:\n` +
      `• Sleep: Protect 7.5–9 hours in a cool, dark room — most muscle protein synthesis and CNS recovery happens overnight.\n` +
      `• Active Recovery: 20–30 minutes of low-impact Zone-2 walking (8,000–10,000 steps) accelerates soreness clearance.\n` +
      `• Deloading: Every 6–8 hard weeks, trim working sets by 40% for 5–7 days while keeping load moderate.`
    );
  }

  return (
    header +
    `Form & Programming Reference:\n` +
    `• Brace ribs over pelvis before initiating any heavy compound lift.\n` +
    `• Use a controlled 2–3 second eccentric lowering phase and a crisp concentric drive.\n` +
    `• Leave 1–2 reps in reserve (RIR) on heavy barbell work and push closer to failure on cables and machines.\n` +
    `Configure GEMINI_API_KEY in server environment variables to enable live conversational coaching.`
  );
}

export const AICoachSection: React.FC = () => {
  const { state, derivedMetrics, appendCoachMessage, clearCoachHistory } = useForge();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [liveAvailable, setLiveAvailable] = useState<boolean | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const isStaticGitHubPages =
    import.meta.env.VITE_DEPLOY_TARGET === 'github-pages' ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

  useEffect(() => {
    if (isStaticGitHubPages) {
      setLiveAvailable(false);
      return;
    }

    let active = true;
    fetch('/api/coach/status')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return { liveAvailable: false };
        }
        return (await res.json()) as { liveAvailable?: boolean };
      })
      .then((data: { liveAvailable?: boolean }) => {
        if (active) setLiveAvailable(Boolean(data.liveAvailable));
      })
      .catch(() => {
        if (active) setLiveAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [isStaticGitHubPages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.coachMessages.length, sending]);

  const activeProgramName = TRAINING_PROGRAMS.find(
    (p) => p.id === state.activeProgram?.programId,
  )?.name;

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    setInput('');
    setErrorBanner(null);
    appendCoachMessage({ role: 'user', content });
    setSending(true);

    // Explicitly labelled demo mode when server has no GEMINI_API_KEY configured
    if (liveAvailable === false) {
      window.setTimeout(() => {
        const demoReply = buildPredefinedDemoReply(content, {
          name: state.profile.name,
          goal: state.profile.fitnessGoal,
          experience: state.profile.experience,
          workoutsThisWeek: derivedMetrics.workoutsThisWeek,
          streak: derivedMetrics.streakDays,
          calories: derivedMetrics.todayMealsTotals.calories,
          targetCalories: state.nutritionTargets.calories,
          protein: derivedMetrics.todayMealsTotals.protein,
          targetProtein: state.nutritionTargets.protein,
        });
        appendCoachMessage({ role: 'assistant', content: demoReply, mode: 'demo' });
        setSending(false);
      }, 320);
      return;
    }

    try {
      const historyPayload = [
        ...state.coachMessages.slice(-12).map((m) => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content },
      ];

      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          userContext: {
            name: state.profile.name,
            goal: state.profile.fitnessGoal,
            experience: state.profile.experience,
            weight: state.profile.weightKg,
            unit: state.settings.unit,
            streak: derivedMetrics.streakDays,
            activeProgram: activeProgramName,
            recentWorkoutCount: state.completedWorkouts.length,
            dailyCalorieTarget: state.nutritionTargets.calories,
            todayCalories: derivedMetrics.todayMealsTotals.calories,
            todayProtein: derivedMetrics.todayMealsTotals.protein,
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string; code?: string };

      if (!res.ok) {
        if (res.status === 503 && data.code === 'AI_NOT_CONFIGURED') {
          setLiveAvailable(false);
          setErrorBanner('Live AI is not configured on this server. Switched to Demo Knowledge Mode.');
          return;
        }
        throw new Error(data.error || `Coach request failed (${res.status})`);
      }

      if (data.reply) {
        appendCoachMessage({ role: 'assistant', content: data.reply, mode: 'live' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to the AI coach endpoint.';
      setErrorBanner(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            AI Fitness Coach
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Personalized guidance grounded in your active profile, training volume, and nutrition log.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {liveAvailable === null
              ? 'Checking coach service...'
              : liveAvailable
              ? 'Live Server-Side AI Connected'
              : isStaticGitHubPages
              ? 'GitHub Pages Static Mode · Predefined Knowledge Base'
              : 'Demo Mode · Predefined Knowledge Base'}
          </span>
          <button
            type="button"
            onClick={clearCoachHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Chat
          </button>
        </div>
      </div>

      {liveAvailable === false && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {isStaticGitHubPages ? (
              <>
                <strong>GitHub Pages Static Fallback:</strong> GitHub Pages serves the static frontend only and cannot run server-side API routes. Replies below use FORGE X&apos;s predefined coaching knowledge base; deploy on Vercel with <code className="font-mono">GEMINI_API_KEY</code> for live server-side AI coaching.
              </>
            ) : (
              <>
                <strong>Demo Mode Active:</strong> No server-side <code className="font-mono">GEMINI_API_KEY</code> was detected. Replies below come from FORGE X&apos;s predefined coaching templates rather than a live language model.
              </>
            )}
          </span>
        </div>
      )}

      {errorBanner && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Main Conversational Panel */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col h-[580px] overflow-hidden">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.coachMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                      : 'bg-[#FF6B24] text-white'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#FF6B24] text-white'
                      : 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p
                    className={`text-[10px] font-mono mt-2 ${
                      isUser ? 'text-white/75 text-right' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {msg.timestamp}
                    {msg.mode === 'demo' ? ' · Demo Template' : msg.mode === 'live' ? ' · Live AI' : ''}
                  </p>
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-xl bg-[#FF6B24] text-white flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm text-[var(--text-muted)]">
                Analyzing your profile and preparing coaching response...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Suggestions */}
        <div className="px-5 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 flex items-center gap-2 overflow-x-auto">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={sending}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#FF6B24] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about form cues, workout splits, macro targets, or recovery..."
            className="flex-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] disabled:opacity-45 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
