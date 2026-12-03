"use client";
import React, { useEffect } from 'react';
import {
  X,
  ChevronRight,
  Users,
  Eye,
  Film,
  Check,
  Sparkles,
  Heart,
  Award,
} from 'lucide-react';
import {
  ArtworkVariant,
  AvatarShape,
  CommentBadgeKind,
  INITIAL_FEATURED_VIDEOS,
  NEWEST_CREATORS,
  formatCompactNumber,
} from '../../data/pimp-catalog';
import { ArtworkThumbnail } from './ArtworkThumbnail';

export interface SelectedCommentUser {
  author: string;
  initials: string;
  color: string;
  avatarShape?: AvatarShape;
  badges?: CommentBadgeKind[];
  reputation?: string;
}

interface UserProfilePopupProps {
  user: SelectedCommentUser | null;
  onClose: () => void;
  onViewProfile: (authorName: string) => void;
}

const ARTWORK_CYCLE: ArtworkVariant[] = [
  'anamorphic',
  'prism',
  'neon-drift',
  'horizon',
  'orbit',
  'terrace',
  'waveform',
  'studio',
];

const BADGE_DISPLAY: Record<
  CommentBadgeKind,
  { label: string; bg: string; icon: React.ReactNode }
> = {
  creator: {
    label: 'Creator',
    bg: '#f261b8',
    icon: <Film className="w-2.5 h-2.5 text-white" />,
  },
  verified: {
    label: 'Verified',
    bg: '#38bdf8',
    icon: <Check className="w-2.5 h-2.5 text-white stroke-[3]" />,
  },
  '4k': {
    label: '4K Curator',
    bg: '#a855f7',
    icon: <Sparkles className="w-2.5 h-2.5 text-white" />,
  },
  supporter: {
    label: 'Supporter',
    bg: '#2bc85a',
    icon: <Heart className="w-2.5 h-2.5 text-white fill-current" />,
  },
  critic: {
    label: 'Top Critic',
    bg: '#f59e0b',
    icon: <Award className="w-2.5 h-2.5 text-white" />,
  },
};

function computeUserStats(user: SelectedCommentUser) {
  const creatorMatch = NEWEST_CREATORS.find((c) => c.name === user.author);
  const videoMatch = INITIAL_FEATURED_VIDEOS.find((v) => v.creator === user.author);

  const seed = user.author.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const handle =
    creatorMatch?.handle ||
    videoMatch?.creatorHandle ||
    `@${user.author.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'guest'}`;

  const palette: [string, string, string] =
    creatorMatch?.palette ||
    videoMatch?.palette || ['#1f111c', user.color || '#f261b8', '#a855f7'];

  const artwork: ArtworkVariant =
    videoMatch?.artwork || ARTWORK_CYCLE[seed % ARTWORK_CYCLE.length];

  const isKnownCreator = Boolean(creatorMatch || videoMatch);
  const followers = creatorMatch
    ? Math.round(creatorMatch.videoCount * 14)
    : 28 + (seed % 140);
  const savedReels = creatorMatch ? creatorMatch.videoCount : 14 + (seed % 48);
  const reputationScore = isKnownCreator
    ? 680 + (seed % 520)
    : 140 + (seed % 460);
  const totalComments = isKnownCreator
    ? 420 + (seed % 1100)
    : 36 + (seed % 1450);
  const reelsWatched = isKnownCreator
    ? 240 + (seed % 320)
    : 42 + (seed % 190);

  return {
    handle,
    palette,
    artwork,
    followers,
    savedReels,
    reputationScore,
    totalComments,
    reelsWatched,
  };
}

export const UserProfilePopup: React.FC<UserProfilePopupProps> = ({
  user,
  onClose,
  onViewProfile,
}) => {
  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, onClose]);

  if (!user) return null;

  const stats = computeUserStats(user);
  const badges: CommentBadgeKind[] = (
    user.badges && user.badges.length > 0 ? user.badges : (['supporter'] as CommentBadgeKind[])
  ).slice(0, 5);

  const shapeRadius =
    user.avatarShape === 'circle'
      ? 'rounded-full'
      : user.avatarShape === 'soft'
        ? 'rounded-[22%]'
        : 'rounded-[14px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${user.author} profile card`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[360px] rounded-[16px] overflow-hidden bg-[var(--pb-bg-elevated)] border border-[var(--pb-border-strong)] shadow-2xl"
      >
        {/* Top Banner Artwork */}
        <div className="relative h-28 w-full overflow-hidden bg-[var(--pb-surface)]">
          <ArtworkThumbnail variant={stats.artwork} palette={stats.palette} />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[var(--pb-bg-elevated)] via-[var(--pb-bg-elevated)]/40 to-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user card"
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Card Body */}
        <div className="px-5 pb-5">
          {/* Overlapping Avatar + Name Row */}
          <div className="relative -mt-8 flex items-end gap-3.5">
            {user.avatarShape === 'hex' ? (
              <div className="w-[68px] h-[68px] shrink-0 p-[3px] bg-[var(--pb-bg-elevated)] [clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]">
                <div
                  className="w-full h-full flex items-center justify-center text-lg font-bold text-white [clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]"
                  style={{ backgroundColor: user.color }}
                >
                  {user.initials}
                </div>
              </div>
            ) : (
              <div
                className={`w-[68px] h-[68px] shrink-0 flex items-center justify-center text-lg font-bold text-white border-[3px] border-[var(--pb-bg-elevated)] ring-2 ring-[var(--pb-accent)]/70 shadow-md ${shapeRadius}`}
                style={{ backgroundColor: user.color }}
              >
                {user.initials}
              </div>
            )}

            <div className="min-w-0 pb-0.5 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-2xl leading-none tracking-wide text-[var(--pb-text-primary)] truncate">
                  {user.author}
                </h3>
                {badges.includes('verified') && (
                  <span
                    title="Verified Studio"
                    className="w-4 h-4 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0"
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--pb-text-muted)] truncate">
                {stats.handle}
                {user.reputation ? ` · ${user.reputation}` : ''}
              </p>
            </div>
          </div>

          {/* Clean Unboxed Badges & Community Activity Line (zero-pill discipline) */}
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--pb-text-tertiary)]">
              {badges.map((badgeKey) => {
                const meta = BADGE_DISPLAY[badgeKey];
                return (
                  <span key={badgeKey} className="inline-flex items-center gap-1.5 font-medium">
                    <span
                      className="w-3.5 h-3.5 rounded-[3px] inline-flex items-center justify-center shrink-0"
                      style={{ backgroundColor: meta.bg }}
                    >
                      {meta.icon}
                    </span>
                    <span>{meta.label}</span>
                  </span>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--pb-text-muted)] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{formatCompactNumber(stats.followers)} followers</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>{stats.savedReels} curated reels</span>
              </span>
            </div>
          </div>

          {/* 3-Column Centered KPI Strip */}
          <div className="mt-4 py-3 border-y border-[var(--pb-border)] grid grid-cols-3 gap-2 text-center tabular-nums">
            <div>
              <p className="font-display text-xl leading-tight text-[var(--pb-text-primary)]">
                {formatCompactNumber(stats.reputationScore)}
              </p>
              <p className="text-[11px] text-[var(--pb-text-muted)]">Reputation</p>
            </div>
            <div className="border-x border-[var(--pb-border)] px-1">
              <p className="font-display text-xl leading-tight text-[var(--pb-text-primary)]">
                {formatCompactNumber(stats.totalComments)}
              </p>
              <p className="text-[11px] text-[var(--pb-text-muted)]">Comments</p>
            </div>
            <div>
              <p className="font-display text-xl leading-tight text-[var(--pb-text-primary)]">
                {formatCompactNumber(stats.reelsWatched)}
              </p>
              <p className="text-[11px] text-[var(--pb-text-muted)]">Reels Watched</p>
            </div>
          </div>

          {/* Primary Accent CTA */}
          <button
            type="button"
            onClick={() => {
              const name = user.author;
              onClose();
              onViewProfile(name);
            }}
            className="mt-4 w-full h-11 rounded-[10px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] active:bg-[var(--pb-accent-active)] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View profile</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
