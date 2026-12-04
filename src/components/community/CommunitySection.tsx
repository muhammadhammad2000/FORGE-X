import React, { useMemo, useState } from 'react';
import {
  Heart,
  MessageSquare,
  Send,
  Trophy,
  Target,
  Info,
  Check,
  Plus,
} from 'lucide-react';
import { useForge } from '../../context/ForgeContext';
import type { CommunityPost } from '../../types/fitness';
import { SafeImage } from '../shared/SafeImage';

const BASE_LEADERBOARD = [
  { name: 'Elena Rostova', workouts: 6, volumeKg: 54200, streak: 19 },
  { name: 'Devon Brooks', workouts: 5, volumeKg: 49800, streak: 14 },
  { name: 'Kenji Takahashi', workouts: 5, volumeKg: 43600, streak: 22 },
  { name: 'Sora Lind', workouts: 4, volumeKg: 36900, streak: 11 },
];

export const CommunitySection: React.FC = () => {
  const {
    state,
    derivedMetrics,
    addCommunityPost,
    toggleLikePost,
    addCommentToPost,
    toggleJoinChallenge,
    formatWeight,
  } = useForge();

  const [postType, setPostType] = useState<CommunityPost['type']>('workout');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [metrics, setMetrics] = useState('');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addCommunityPost({
      type: postType,
      title: title.trim(),
      body: body.trim(),
      metrics: metrics.trim() || undefined,
    });
    setTitle('');
    setBody('');
    setMetrics('');
  };

  const handleAddComment = (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    addCommentToPost(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const leaderboard = useMemo(() => {
    const myWeeklyVolume = state.completedWorkouts
      .slice(0, 5)
      .reduce((sum, w) => sum + w.totalVolumeKg, 0);

    const rows = BASE_LEADERBOARD.map((r) => ({ ...r, isMe: false }));
    if (state.settings.privacy.showOnLeaderboard) {
      rows.push({
        name: `${state.profile.name} (You)`,
        workouts: derivedMetrics.workoutsThisWeek,
        volumeKg: myWeeklyVolume,
        streak: derivedMetrics.streakDays,
        isMe: true,
      });
    }
    return rows.sort((a, b) => b.volumeKg - a.volumeKg);
  }, [
    state.completedWorkouts,
    state.profile.name,
    state.settings.privacy.showOnLeaderboard,
    derivedMetrics.workoutsThisWeek,
    derivedMetrics.streakDays,
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Community
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Share workout milestones, join weekly training challenges, and track leaderboard standings.
        </p>
      </div>

      {/* Transparent Local Demo Notice */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        <Info className="h-4 w-4 text-[#FF6B24] shrink-0 mt-0.5" />
        <span>
          <strong>Local Demo Mode:</strong> Posts, likes, comments, and challenge joins are persisted locally in your browser via localStorage. Wire your Supabase credentials in <code className="font-mono">.env</code> to enable live multi-user social feeds.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Feed Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* New Post Composer */}
          <form
            onSubmit={handlePublish}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Share Update</h2>
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-secondary)]">
                {(['workout', 'progress', 'achievement'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostType(t)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                      postType === t ? 'bg-[#FF6B24] text-white' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline (e.g., Finished Pull Day with a new barbell row PR)"
              className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            />
            <textarea
              rows={2}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what worked, cues you focused on, or your takeaway..."
              className="w-full rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] resize-none"
            />
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={metrics}
                onChange={(e) => setMetrics(e.target.value)}
                placeholder="Optional metric highlight (e.g., 55 min · 9,200 kg)"
                className="flex-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B24] hover:bg-[#FF8A45] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" /> Publish Post
              </button>
            </div>
          </form>

          {/* Posts List */}
          {state.communityPosts.map((post) => {
            const commentsOpen = openCommentsId === post.id;
            return (
              <article
                key={post.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {post.authorAvatar ? (
                      <SafeImage
                        src={post.authorAvatar}
                        alt={post.authorName}
                        className="h-10 w-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-strong)] flex items-center justify-center text-xs font-bold text-[#FF6B24] shrink-0">
                        {post.authorInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {post.authorName}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {post.authorRole} · {post.timestamp}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium capitalize text-[#FF6B24] shrink-0">
                    {post.type}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{post.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{post.body}</p>
                  {post.metrics && (
                    <p className="text-xs font-mono font-semibold text-[#FF6B24] mt-2">
                      {post.metrics}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 pt-3 border-t border-[var(--border-subtle)] text-xs">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                      post.likedByMe
                        ? 'text-[#FF6B24]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} />
                    <span className="font-mono tabular-nums">{post.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenCommentsId(commentsOpen ? null : post.id)}
                    className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span className="font-mono tabular-nums">{post.comments.length} Comments</span>
                  </button>
                </div>

                {commentsOpen && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                    {post.comments.map((c) => (
                      <div key={c.id} className="text-xs bg-[var(--bg-secondary)] rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-[var(--text-primary)]">{c.author}</span>
                          <span className="text-[var(--text-muted)]">{c.timestamp}</span>
                        </div>
                        <p className="text-[var(--text-secondary)]">{c.text}</p>
                      </div>
                    ))}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddComment(post.id);
                          }
                        }}
                        placeholder="Write a comment..."
                        className="flex-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddComment(post.id)}
                        aria-label="Send comment"
                        className="h-8 w-8 rounded-xl bg-[#FF6B24] text-white flex items-center justify-center shrink-0"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Right Column: Leaderboard & Weekly Challenges */}
        <div className="lg:col-span-5 space-y-6">
          {/* Leaderboard */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#FF6B24]" />
              Weekly Volume Leaderboard
            </h2>
            <div className="divide-y divide-[var(--border-subtle)]">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.name}
                  className={`py-3 flex items-center justify-between gap-3 text-sm ${
                    row.isMe ? 'text-[#FF6B24] font-semibold' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[var(--text-muted)] w-5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate">{row.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)] font-normal">
                        {row.workouts} sessions · {row.streak}d streak
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                    {formatWeight(row.volumeKg, 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Fitness Challenges */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Target className="h-4 w-4 text-[#FF6B24]" />
              Fitness Challenges
            </h2>
            <div className="space-y-4">
              {state.challenges.map((ch) => {
                const pct = Math.min(100, Math.round((ch.currentProgress / ch.targetValue) * 100));
                return (
                  <div
                    key={ch.id}
                    className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {ch.timeframe} · {ch.participants} athletes
                        </p>
                        <h3 className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                          {ch.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleJoinChallenge(ch.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          ch.joined
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#FF6B24] hover:bg-[#FF8A45] text-white'
                        }`}
                      >
                        {ch.joined && <Check className="h-3 w-3" />}
                        {ch.joined ? 'Joined' : 'Join'}
                      </button>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{ch.targetLabel}</p>
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] mb-1 tabular-nums">
                        <span>
                          {ch.currentProgress.toLocaleString()} / {ch.targetValue.toLocaleString()} {ch.unit}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden">
                        <div className="h-full rounded-full bg-[#FF6B24]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
