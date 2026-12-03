"use client";
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  Film,
  Flag,
  Heart,
  MessageSquare,
  MoreHorizontal,
  Play,
  Plus,
  Send,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AvatarShape,
  CommentBadgeKind,
  MemberBreakdownItem,
  MemberCommentActivity,
  MemberReputationPoint,
  MemberWallPost,
  VideoItem,
  formatCompactNumber,
  getMemberProfile,
} from '../../data/pimp-catalog';
import { ArtworkThumbnail } from './ArtworkThumbnail';
import { VideoCard } from './VideoCard';
import { SelectedCommentUser, UserProfilePopup } from './UserProfilePopup';

interface UserProfilePageProps {
  memberName: string;
  memberPreset?: {
    initials?: string;
    color?: string;
    avatarShape?: AvatarShape;
    badges?: CommentBadgeKind[];
  } | null;
  allVideos: VideoItem[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  followedCreators: Record<string, boolean>;
  onBackHome: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectCreatorChannel: (creatorName: string) => void;
  onSelectMemberProfile: (user: SelectedCommentUser) => void;
  onToggleLike: (id: string) => void;
  onToggleFollow: (name: string) => void;
}

type ProfileTab = 'overview' | 'comments' | 'saved' | 'wall';
type RepRange = '30d' | '1y' | 'all';
type CommentSort = 'recent' | 'top';

const BADGE_META: Record<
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

const MemberAvatar: React.FC<{
  initials: string;
  color: string;
  shape: AvatarShape;
  sizeClass?: string;
  textClass?: string;
  withHeroFrame?: boolean;
}> = ({
  initials,
  color,
  shape,
  sizeClass = 'w-24 h-24 sm:w-[112px] sm:h-[112px]',
  textClass = 'text-2xl sm:text-3xl',
  withHeroFrame = false,
}) => {
  if (shape === 'hex') {
    return (
      <div
        className={`${sizeClass} shrink-0 p-[3px] ${
          withHeroFrame ? 'bg-[var(--pb-bg-base)]' : 'bg-transparent'
        } [clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]`}
      >
        <div
          className={`w-full h-full flex items-center justify-center font-bold text-white ${textClass} [clip-path:polygon(50%_0%,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]`}
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
      </div>
    );
  }

  const radius =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'soft'
        ? 'rounded-[22%]'
        : 'rounded-[18px]';

  return (
    <div
      className={`${sizeClass} shrink-0 flex items-center justify-center font-bold text-white ${textClass} ${radius} ${
        withHeroFrame
          ? 'border-[4px] border-[var(--pb-bg-base)] ring-[3px] ring-[#a855f7] shadow-lg'
          : ''
      }`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
};

const ProportionBreakdownCard: React.FC<{
  title: string;
  items: MemberBreakdownItem[];
}> = ({ title, items }) => {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded ? items : items.slice(0, 4);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)]">
          {title}
        </h4>
        <span className="text-[11px] text-[var(--pb-text-muted)] tabular-nums">
          {items.reduce((acc, i) => acc + i.count, 0)} reels
        </span>
      </div>

      {/* Stacked Proportion Bar */}
      <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--pb-surface)]">
        {items.map((item) => (
          <div
            key={item.label}
            style={{ width: `${item.pct}%`, backgroundColor: item.color }}
            title={`${item.label}: ${item.pct}%`}
            className="h-full first:rounded-l-full last:rounded-r-full transition-all"
          />
        ))}
      </div>

      {/* Legend Rows */}
      <ul className="space-y-2">
        {visibleItems.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between text-[13px] tabular-nums"
          >
            <span className="inline-flex items-center gap-2 text-[var(--pb-text-primary)] font-medium min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span className="text-[var(--pb-text-muted)] shrink-0">
              <strong className="text-[var(--pb-text-primary)] font-bold">{item.count}</strong> ·{' '}
              {item.pct}%
            </span>
          </li>
        ))}
      </ul>

      {items.length > 4 && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
        >
          <span>{expanded ? 'Show less' : `Show more (${items.length - 4})`}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
};

const ReputationChart: React.FC<{
  points: MemberReputationPoint[];
}> = ({ points }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 640;
  const height = 190;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = points.map((p) => p.value);
  const minVal = Math.max(0, Math.floor(Math.min(...values) * 0.85));
  const maxVal = Math.ceil(Math.max(...values) * 1.08) || 100;
  const range = Math.max(1, maxVal - minVal);

  const coords = points.map((p, i) => {
    const x = padLeft + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
    const y = padTop + plotH - ((p.value - minVal) / range) * plotH;
    return { ...p, x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.33, 0.66, 1].map((t) => ({
    val: Math.round(minVal + range * t),
    y: padTop + plotH - t * plotH,
  }));

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : coords[coords.length - 1];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-[var(--pb-text-muted)] tabular-nums">
        <span>
          {hoveredIdx !== null ? `${activePoint.label} standing:` : 'Current standing:'}{' '}
          <strong className="text-[var(--pb-text-primary)]">{activePoint.value} pts</strong>
        </span>
        <span className="text-[11px]">Earned via upvotes &amp; reviews</span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[175px] sm:h-[200px] overflow-visible select-none"
          role="img"
          aria-label="Community reputation trend chart"
        >
          <defs>
            <linearGradient id="plumrep-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f261b8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#f261b8" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid + Y Labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="currentColor"
                className="text-[var(--pb-border)]"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[var(--pb-text-muted)] text-[11px] tabular-nums"
              >
                {tick.val}
              </text>
            </g>
          ))}

          {/* Area Fill & Stroke */}
          <path d={areaPath} fill="url(#plumrep-area-grad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#f261b8"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Interactive Data Points + X Labels */}
          {coords.map((pt, idx) => {
            const isActive = hoveredIdx === idx || (hoveredIdx === null && idx === coords.length - 1);
            return (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(idx)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.5}
                  fill={isActive ? '#f261b8' : 'var(--pb-bg-elevated)'}
                  stroke="#f261b8"
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[var(--pb-text-muted)] text-[11px]"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  memberName,
  memberPreset,
  allVideos,
  likedIds,
  savedIds,
  followedCreators,
  onBackHome,
  onSelectVideo,
  onSelectCreatorChannel,
  onSelectMemberProfile,
  onToggleLike,
  onToggleFollow,
}) => {
  const profile = useMemo(
    () => getMemberProfile(memberName, allVideos, memberPreset ?? undefined),
    [memberName, allVideos, memberPreset]
  );

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [repRange, setRepRange] = useState<RepRange>('1y');
  const [commentSort, setCommentSort] = useState<CommentSort>('recent');
  const [commentVotes, setCommentVotes] = useState<Record<string, 'up' | 'down' | null>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ week: number; day: number; level: number } | null>(
    null
  );

  const [wallPosts, setWallPosts] = useState<MemberWallPost[]>(profile.wallPosts);
  const [wallInput, setWallInput] = useState('');
  const [likedWallIds, setLikedWallIds] = useState<Record<string, boolean>>({});
  const [popupUser, setPopupUser] = useState<SelectedCommentUser | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWallPosts(profile.wallPosts);
    setWallInput('');
    setActiveTab('overview');
    setCommentSort('recent');
    setMenuOpen(false);
    setPopupUser(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [memberName, profile.wallPosts]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const isFollowing = !!followedCreators[profile.name];
  const followerDisplay = profile.followers + (isFollowing ? 1 : 0);

  // Merge user's live bookmarked reels when viewing Studio Guest
  const displayedSavedReels = useMemo(() => {
    if (profile.name !== 'Studio Guest') return profile.savedReels;
    const liveSaved = allVideos.filter((v) => savedIds[v.id]);
    const combined = [...liveSaved];
    for (const item of profile.savedReels) {
      if (!combined.some((v) => v.id === item.id)) combined.push(item);
    }
    return combined;
  }, [profile.name, profile.savedReels, allVideos, savedIds]);

  const repPoints =
    repRange === '30d'
      ? profile.reputationSeries.days30
      : repRange === '1y'
        ? profile.reputationSeries.year1
        : profile.reputationSeries.all;

  const handleSubmitWallNote = (e: React.FormEvent) => {
    e.preventDefault();
    const text = wallInput.trim();
    if (!text) return;
    const nextPost: MemberWallPost = {
      id: `wall-${Date.now()}`,
      author: 'Studio Guest',
      initials: 'SG',
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: ['4k', 'supporter'],
      time: 'Just now',
      text,
      likes: 1,
    };
    setWallPosts((prev) => [nextPost, ...prev]);
    setWallInput('');
    showToast('Posted note to wall');
  };

  const heatmapBgClass = (level: number) => {
    if (level === 0) return 'bg-[var(--pb-surface)]';
    if (level === 1) return 'bg-[#f261b8]/25';
    if (level === 2) return 'bg-[#f261b8]/45';
    if (level === 3) return 'bg-[#f261b8]/72';
    return 'bg-[#f261b8]';
  };

  const negativePct = Number((100 - profile.stats.standing.upvoteRatio).toFixed(1));

  const sortedUserComments = useMemo(() => {
    const copy = [...profile.userComments];
    if (commentSort === 'top') {
      copy.sort((a, b) => b.score - a.score);
    } else {
      copy.sort((a, b) => b.timestampMs - a.timestampMs);
    }
    return copy;
  }, [profile.userComments, commentSort]);

  const toggleCommentVote = (commentId: string, dir: 'up' | 'down') => {
    setCommentVotes((prev) => ({
      ...prev,
      [commentId]: prev[commentId] === dir ? null : dir,
    }));
  };

  const renderUserCommentCard = (item: MemberCommentActivity) => {
    const vote = commentVotes[item.id] ?? null;
    const score = item.score + (vote === 'up' ? 1 : vote === 'down' ? -1 : 0);

    return (
      <article
        key={item.id}
        className="rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
      >
        <div className="min-w-0 flex-1 space-y-2">
          {/* Context line: Commented on / Replied on */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--pb-text-muted)]">
            <span className="font-bold text-[var(--pb-accent)]">
              {item.replyingTo ? `Replied to ${item.replyingTo}` : 'Commented on'}
            </span>
            <button
              type="button"
              onClick={() => onSelectVideo(item.video)}
              className="font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors truncate max-w-[260px] sm:max-w-md text-left cursor-pointer"
            >
              {item.video.title}
            </button>
            <span aria-hidden="true">·</span>
            <span>{item.time}</span>
            {item.edited && <span className="italic">(edited)</span>}
          </div>

          {/* Comment Text */}
          <p className="text-sm leading-relaxed text-[var(--pb-text-tertiary)]">
            {item.text}
          </p>

          {/* Footer: Up/Down Vote + Jump to Discussion */}
          <div className="pt-0.5 flex flex-wrap items-center gap-4 text-xs">
            <div className="inline-flex items-center gap-1 tabular-nums">
              <button
                type="button"
                onClick={() => toggleCommentVote(item.id, 'up')}
                aria-label="Upvote comment"
                aria-pressed={vote === 'up'}
                className={`w-7 h-7 rounded-[4px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                  vote === 'up'
                    ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                    : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                }`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <span
                className={`min-w-[20px] text-center font-bold ${
                  vote === 'up'
                    ? 'text-[var(--pb-accent)]'
                    : vote === 'down'
                      ? 'text-[var(--pb-red)]'
                      : 'text-[var(--pb-text-primary)]'
                }`}
              >
                {score}
              </span>
              <button
                type="button"
                onClick={() => toggleCommentVote(item.id, 'down')}
                aria-label="Downvote comment"
                aria-pressed={vote === 'down'}
                className={`w-7 h-7 rounded-[4px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                  vote === 'down'
                    ? 'text-[var(--pb-red)] bg-[var(--pb-red)]/10'
                    : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectVideo(item.video)}
              className="text-xs font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
            >
              Open discussion →
            </button>
          </div>
        </div>

        {/* Mini 16:9 Reel Preview */}
        <button
          type="button"
          onClick={() => onSelectVideo(item.video)}
          aria-label={`Watch ${item.video.title}`}
          className="group relative w-full sm:w-36 aspect-video rounded-[8px] overflow-hidden bg-[var(--pb-surface)] shrink-0 cursor-pointer"
        >
          <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.04]">
            <ArtworkThumbnail variant={item.video.artwork} palette={item.video.palette} />
          </div>
          <span
            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold tabular-nums text-white"
            style={{ backgroundColor: 'var(--pb-badge-scrim)' }}
          >
            {item.video.duration}
          </span>
        </button>
      </article>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
      {/* Top Breadcrumb Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--pb-text-tertiary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to PlumReel</span>
        </button>

        {profile.isCreator && (
          <button
            type="button"
            onClick={() => onSelectCreatorChannel(profile.name)}
            className="h-9 px-3.5 rounded-[40px] border border-[var(--pb-accent)]/50 bg-[var(--pb-accent-tint)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent)] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Film className="w-3.5 h-3.5" />
            <span>View Filmmaker Channel →</span>
          </button>
        )}
      </div>

      {/* HERO BANNER + IDENTITY HEADER */}
      <section className="space-y-4">
        {/* 7:2 Cinema Banner */}
        <div className="relative w-full aspect-[16/5] sm:aspect-[7/2] rounded-[14px] overflow-hidden bg-[var(--pb-surface)] border border-[var(--pb-border)]">
          <ArtworkThumbnail
            variant={profile.bannerArtwork}
            palette={profile.bannerPalette}
            title={`${profile.name} banner`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--pb-bg-base)]/80 via-[var(--pb-bg-base)]/25 to-transparent"
          />
        </div>

        {/* Overlapping Avatar + Identity Strip */}
        <div className="px-1 sm:px-3">
          <div className="relative -mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4 min-w-0">
              <MemberAvatar
                initials={profile.initials}
                color={profile.color}
                shape={profile.avatarShape}
                withHeroFrame
              />

              <div className="min-w-0 pb-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-3xl sm:text-[34px] leading-none tracking-wide text-[var(--pb-text-primary)] truncate">
                    {profile.name}
                  </h1>
                  {profile.badges.includes('verified') && (
                    <span
                      title="Verified Member"
                      className="w-5 h-5 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[var(--pb-text-muted)] flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                  <span className="font-bold text-[var(--pb-text-tertiary)]">{profile.handle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Member since {profile.memberSince}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{formatCompactNumber(profile.profileViews)} profile views</span>
                  </span>
                </p>
              </div>
            </div>

            {/* Follow + Kebab Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {profile.name !== 'Studio Guest' && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleFollow(profile.name);
                    showToast(
                      isFollowing
                        ? `Unfollowed ${profile.name}`
                        : `Following ${profile.name}`
                    );
                  }}
                  className={`h-10 px-4 rounded-[8px] text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isFollowing
                      ? 'bg-[var(--pb-accent)] text-white'
                      : 'border border-[var(--pb-accent)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent)] hover:text-white'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              )}

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Profile options"
                  aria-expanded={menuOpen}
                  className="w-10 h-10 rounded-[8px] border border-[var(--pb-border-strong)] bg-[var(--pb-bg-elevated)] hover:border-[var(--pb-accent)] text-[var(--pb-text-primary)] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 py-1.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border-strong)] shadow-xl z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigator.clipboard?.writeText(window.location.href).catch(() => {});
                        showToast('Profile link copied');
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
                      <span>Copy profile link</span>
                    </button>
                    {profile.isCreator && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onSelectCreatorChannel(profile.name);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-bold text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>Open Creator Channel</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        showToast('Report submitted for review');
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-[var(--pb-red)] hover:bg-[var(--pb-surface)] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Report profile</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Unboxed Badge Squares + Followers / Following + Bio */}
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--pb-text-tertiary)]">
              {profile.badges.map((badgeKey) => {
                const meta = BADGE_META[badgeKey];
                return (
                  <span key={badgeKey} className="inline-flex items-center gap-1.5 font-bold">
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

              <span className="text-[var(--pb-border-strong)]" aria-hidden="true">
                |
              </span>

              <span className="inline-flex items-center gap-3 tabular-nums text-[var(--pb-text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <strong className="text-[var(--pb-text-primary)]">
                    {formatCompactNumber(followerDisplay)}
                  </strong>{' '}
                  followers
                </span>
                <span>
                  <strong className="text-[var(--pb-text-primary)]">{profile.following}</strong>{' '}
                  following
                </span>
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[var(--pb-text-tertiary)] max-w-3xl">
              {profile.bio}
            </p>

            {/* Optional Pinned Cinema Frame (replaces reaction GIF in reading wireframe) */}
            {profile.pinnedFrame && (
              <button
                type="button"
                onClick={() => onSelectVideo(profile.pinnedFrame!.video)}
                className="group flex items-center gap-3 p-2.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] hover:border-[var(--pb-accent)] transition-colors text-left max-w-md cursor-pointer"
              >
                <div className="relative w-24 aspect-video rounded-[6px] overflow-hidden bg-[var(--pb-surface)] shrink-0">
                  <ArtworkThumbnail
                    variant={profile.pinnedFrame.video.artwork}
                    palette={profile.pinnedFrame.video.palette}
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-4 h-4 text-white fill-current" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--pb-accent)]">
                    Pinned Favorite Frame
                  </p>
                  <p className="text-xs font-bold text-[var(--pb-text-primary)] truncate group-hover:text-[var(--pb-accent)] transition-colors">
                    {profile.pinnedFrame.title}
                  </p>
                  <p className="text-[11px] text-[var(--pb-text-muted)] line-clamp-1">
                    {profile.pinnedFrame.note}
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* SEGMENTED TAB CONTROL: Overview | Comments | Saved Reels | Wall */}
      <div
        role="tablist"
        aria-label="Member profile sections"
        className="inline-flex items-center p-1 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] max-w-full overflow-x-auto no-scrollbar"
      >
        {(
          [
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'comments', label: `Comments (${profile.userComments.length})`, icon: MessageSquare },
            { id: 'saved', label: `Saved Reels (${displayedSavedReels.length})`, icon: Bookmark },
            { id: 'wall', label: `Wall (${wallPosts.length})`, icon: Sparkles },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`h-9 px-3.5 sm:px-4 rounded-[7px] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--pb-surface)] text-[var(--pb-text-primary)] shadow-sm'
                  : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[var(--pb-accent)]' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* CARD 1: WATCH LOG + HEATMAP + 3-COL STATS + VOTE BAR + PROPORTIONS */}
          <section className="rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 sm:p-6 space-y-6">
            {/* Watch Log Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[var(--pb-accent)]" />
                  <h2 className="text-base sm:text-lg font-bold text-[var(--pb-text-primary)] tabular-nums">
                    {profile.watchLog.totalTimeLabel}
                  </h2>
                </div>
                <p className="text-xs text-[var(--pb-text-muted)] mt-0.5">
                  {hoveredCell
                    ? `Week ${hoveredCell.week + 1}, Day ${hoveredCell.day + 1} · ${
                        hoveredCell.level === 0
                          ? 'No reels logged'
                          : `${hoveredCell.level * 24}m streamed`
                      }`
                    : 'Last 52 weeks of viewing sessions'}
                </p>
              </div>

              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--pb-text-muted)]">
                Watch log
              </span>
            </div>

            {/* 52x7 Heatmap (Fluid on desktop, cleanly scrollable on narrow mobile) */}
            <div className="space-y-2">
              <div className="overflow-x-auto no-scrollbar pb-1">
                <div
                  className="grid grid-flow-col gap-[3px] min-w-[560px]"
                  style={{ gridTemplateColumns: 'repeat(52, minmax(0, 1fr))' }}
                  aria-label="Yearly watch activity heatmap"
                >
                  {profile.watchLog.heatmap.map((weekCols, wIdx) => (
                    <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                      {weekCols.map((level, dIdx) => (
                        <button
                          key={`${wIdx}-${dIdx}`}
                          type="button"
                          onMouseEnter={() => setHoveredCell({ week: wIdx, day: dIdx, level })}
                          onMouseLeave={() => setHoveredCell(null)}
                          onFocus={() => setHoveredCell({ week: wIdx, day: dIdx, level })}
                          aria-label={`Week ${wIdx + 1} day ${dIdx + 1}: level ${level}`}
                          className={`aspect-square w-full rounded-[2px] ${heatmapBgClass(
                            level
                          )} transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-[var(--pb-accent)]`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--pb-text-muted)]">
                <span>12 months ago</span>
                <div className="inline-flex items-center gap-1.5">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={`w-2.5 h-2.5 rounded-[2px] ${heatmapBgClass(lvl)}`}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* 3-Column Rule-Separated Definition Stats */}
            <div className="pt-5 border-t border-[var(--pb-border)] grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-[var(--pb-border)]">
              {/* Viewing */}
              <div className="sm:pr-6 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)]">
                  Viewing
                </h3>
                <dl className="space-y-1.5 text-[13px] tabular-nums">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Reels watched</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.viewing.reelsWatched}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Hours streamed</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.viewing.hoursStreamed}h
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">4K playback share</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.viewing.fourKShare}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Longest streak</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.viewing.longestStreak}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Community */}
              <div className="sm:px-6 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)]">
                  Community
                </h3>
                <dl className="space-y-1.5 text-[13px] tabular-nums">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Comments posted</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {formatCompactNumber(profile.stats.community.commentsPosted)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Video reviews</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.community.reviewsWritten}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Helpful upvotes</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {formatCompactNumber(profile.stats.community.helpfulVotes)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Curated lists</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.community.curatedLists}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Standing */}
              <div className="sm:pl-6 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)]">
                  Standing
                </h3>
                <dl className="space-y-1.5 text-[13px] tabular-nums">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Reputation score</dt>
                    <dd className="font-bold text-[var(--pb-accent)]">
                      {formatCompactNumber(profile.stats.standing.reputationScore)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Upvote ratio</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.standing.upvoteRatio}%
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Top category</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.stats.standing.topCategory}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--pb-text-muted)]">Active days</dt>
                    <dd className="font-bold text-[var(--pb-text-primary)]">
                      {profile.watchLog.activeDays} / 365
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Comment Vote Split Bar */}
            <div className="pt-5 border-t border-[var(--pb-border)] space-y-2">
              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--pb-surface)]">
                <div
                  style={{ width: `${profile.stats.standing.upvoteRatio}%` }}
                  className="h-full bg-[var(--pb-accent)]"
                />
                <div
                  style={{ width: `${negativePct}%` }}
                  className="h-full bg-[var(--pb-red)]/80"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-4 text-[var(--pb-text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--pb-accent)]" />
                    <span>Helpful upvotes ({profile.stats.standing.upvoteRatio}%)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--pb-red)]/80" />
                    <span>Downvotes ({negativePct}%)</span>
                  </span>
                </div>
                <span className="font-bold text-[var(--pb-text-primary)]">
                  {Math.round(profile.stats.standing.upvoteRatio)}% positive
                </span>
              </div>
            </div>

            {/* Two Half-Width Proportion Breakdowns */}
            <div className="pt-5 border-t border-[var(--pb-border)] grid grid-cols-1 md:grid-cols-2 gap-6">
              <ProportionBreakdownCard title="Format Mix" items={profile.formatMix} />
              <ProportionBreakdownCard title="Category Taste" items={profile.categoryTaste} />
            </div>
          </section>

          {/* CARD 2: REPUTATION TREND CHART */}
          <section className="rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[var(--pb-accent)]" />
                <h2 className="font-display text-xl tracking-wide uppercase text-[var(--pb-text-primary)]">
                  Reputation
                </h2>
              </div>

              <div
                role="group"
                aria-label="Reputation time range"
                className="inline-flex items-center p-0.5 rounded-[8px] bg-[var(--pb-surface)] border border-[var(--pb-border)]"
              >
                {(
                  [
                    { id: '30d', label: '30 days' },
                    { id: '1y', label: '1 year' },
                    { id: 'all', label: 'All' },
                  ] as const
                ).map((opt) => {
                  const active = repRange === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRepRange(opt.id)}
                      className={`h-7 px-3 rounded-[6px] text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--pb-bg-base)] text-[var(--pb-text-primary)] shadow-sm'
                          : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ReputationChart points={repPoints} />
          </section>

          {/* CARD 3: MOST REWATCHED REELS (16:9 Shelf) */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
                Most Rewatched
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className="text-xs font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
              >
                Browse all saved ({displayedSavedReels.length}) →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {profile.mostRewatched.map(({ video, watchCount, lastWatched }) => (
                <article
                  key={video.id}
                  onClick={() => onSelectVideo(video)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectVideo(video);
                    }
                  }}
                  className="group rounded-[10px] overflow-hidden bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] hover:border-[var(--pb-accent)] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video w-full bg-[var(--pb-surface)] overflow-hidden">
                    <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.03]">
                      <ArtworkThumbnail variant={video.artwork} palette={video.palette} />
                    </div>
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[4px] bg-black/70 text-white text-[10px] font-bold tabular-nums">
                      {watchCount}× watched
                    </span>
                    <span
                      className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold tabular-nums text-white"
                      style={{ backgroundColor: 'var(--pb-badge-scrim)' }}
                    >
                      {video.duration}
                    </span>
                  </div>

                  <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                    <h3 className="text-xs sm:text-sm font-bold leading-snug text-[var(--pb-text-primary)] group-hover:text-[var(--pb-accent)] transition-colors line-clamp-2">
                      {video.title}
                    </h3>
                    <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[var(--pb-text-muted)]">
                      <span className="truncate font-medium text-[var(--pb-text-tertiary)]">
                        {video.creator}
                      </span>
                      <span className="shrink-0 tabular-nums">{lastWatched}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* CARD 4: RECENT COMMENTS SECTION */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[var(--pb-accent)]" />
                <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
                  Recent Comments
                </h2>
                <span className="text-sm font-bold text-[var(--pb-text-muted)] tabular-nums">
                  ({profile.userComments.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('comments')}
                className="text-xs font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
              >
                View all comments ({profile.userComments.length}) →
              </button>
            </div>

            <div className="space-y-3">
              {sortedUserComments.slice(0, 3).map(renderUserCommentCard)}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ALL USER COMMENTS */}
      {activeTab === 'comments' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[var(--pb-accent)]" />
              <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
                Comments by {profile.name}
              </h2>
              <span className="text-sm font-bold text-[var(--pb-text-muted)] tabular-nums">
                ({sortedUserComments.length})
              </span>
            </div>

            <div
              role="group"
              aria-label="Sort comments"
              className="inline-flex items-center p-0.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)]"
            >
              {(
                [
                  { id: 'recent', label: 'Newest' },
                  { id: 'top', label: 'Top Voted' },
                ] as const
              ).map((opt) => {
                const active = commentSort === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCommentSort(opt.id)}
                    className={`h-7 px-3 rounded-[6px] text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--pb-surface)] text-[var(--pb-text-primary)] shadow-sm'
                        : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">{sortedUserComments.map(renderUserCommentCard)}</div>
        </section>
      )}

      {/* TAB 3: SAVED REELS */}
      {activeTab === 'saved' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
              Saved Reels
            </h2>
            <span className="text-xs text-[var(--pb-text-muted)] tabular-nums">
              {displayedSavedReels.length} curated items
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-4 gap-y-[2px] sm:gap-y-5">
            {displayedSavedReels.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                isLiked={!!likedIds[video.id]}
                onToggleLike={onToggleLike}
                onSelectVideo={onSelectVideo}
                onSelectCreator={onSelectCreatorChannel}
              />
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: VISITOR WALL */}
      {activeTab === 'wall' && (
        <section className="space-y-5">
          <form
            onSubmit={handleSubmitWallNote}
            className="rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 space-y-3"
          >
            <label
              htmlFor="member-wall-input"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)]"
            >
              Leave a note on {profile.name}’s wall
            </label>
            <textarea
              id="member-wall-input"
              rows={2}
              value={wallInput}
              onChange={(e) => setWallInput(e.target.value)}
              placeholder={`Recommend a 4K reel or leave a note for ${profile.name}...`}
              className="w-full p-3 rounded-[8px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none resize-y"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!wallInput.trim()}
                className="h-9 px-4 rounded-[8px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post Note</span>
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {wallPosts.map((post) => {
              const liked = !!likedWallIds[post.id];
              const likesCount = post.likes + (liked ? 1 : 0);
              const openAuthorCard = () =>
                setPopupUser({
                  author: post.author,
                  initials: post.initials,
                  color: post.color,
                  avatarShape: post.avatarShape,
                  badges: post.badges,
                });

              return (
                <article
                  key={post.id}
                  className="rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 flex items-start gap-3"
                >
                  <button
                    type="button"
                    onClick={openAuthorCard}
                    aria-label={`View ${post.author} summary`}
                    className="cursor-pointer shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
                  >
                    <MemberAvatar
                      initials={post.initials}
                      color={post.color}
                      shape={post.avatarShape}
                      sizeClass="w-10 h-10"
                      textClass="text-xs"
                    />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={openAuthorCard}
                        className="text-sm font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                      >
                        {post.author}
                      </button>
                      <div className="inline-flex items-center gap-1">
                        {post.badges.slice(0, 4).map((b) => (
                          <span
                            key={b}
                            title={BADGE_META[b].label}
                            className="w-3.5 h-3.5 rounded-[3px] inline-flex items-center justify-center"
                            style={{ backgroundColor: BADGE_META[b].bg }}
                          >
                            {BADGE_META[b].icon}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-[var(--pb-text-muted)]">{post.time}</span>
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--pb-text-tertiary)]">
                      {post.text}
                    </p>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setLikedWallIds((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                        className={`h-7 px-2.5 rounded-[6px] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                          liked
                            ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                            : 'bg-[var(--pb-surface)] text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{likesCount}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Commenter Mini-Profile Popup on Wall Posts */}
      <UserProfilePopup
        user={popupUser}
        onClose={() => setPopupUser(null)}
        onViewProfile={() => {
          if (popupUser) {
            onSelectMemberProfile(popupUser);
          }
        }}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-accent)] text-xs font-bold text-[var(--pb-text-primary)] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
