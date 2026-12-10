"use client";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RectangleHorizontal,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Download,
  Bookmark,
  Share2,
  Check,
  Flag,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import {
  VideoItem,
  VideoCategory,
  NEWEST_CREATORS,
  formatCompactNumber,
  getTagsForVideo,
} from '../../data/pimp-catalog';
import { ArtworkThumbnail, CreatorPortrait } from './ArtworkThumbnail';
import { VideoCard } from './VideoCard';
import { CommentSection } from './CommentSection';
import { SelectedCommentUser } from './UserProfilePopup';

interface VideoPageProps {
  video: VideoItem;
  allVideos: VideoItem[];
  likedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  followedCreators: Record<string, boolean>;
  onBackHome: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleFollow: (creatorName: string) => void;
  onSelectCategoryAndGoHome: (cat: VideoCategory) => void;
  onSelectCreatorAndGoHome: (creatorName: string) => void;
  onSelectMemberProfile?: (user: SelectedCommentUser) => void;
  onSearchTagAndGoHome: (tag: string) => void;
}

function parseDurationToSeconds(duration: string): number {
  if (duration === 'LIVE') return 3600;
  const parts = duration.split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 420;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const VideoPage: React.FC<VideoPageProps> = ({
  video,
  allVideos,
  likedIds,
  savedIds,
  followedCreators,
  onSelectVideo,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onSelectCategoryAndGoHome,
  onSelectCreatorAndGoHome,
  onSelectMemberProfile,
  onSearchTagAndGoHome,
}) => {
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [progress, setProgress] = useState(6);
  const [quality, setQuality] = useState<'4K' | '1080p' | '720p'>(video.is4K ? '4K' : '1080p');
  const [theaterMode, setTheaterMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [streamLoading, setStreamLoading] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [resolveNonce, setResolveNonce] = useState(0);

  const [voteState, setVoteState] = useState<'up' | 'down' | null>(null);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [autoplayNext, setAutoplayNext] = useState(true);

  const [creatorSlide, setCreatorSlide] = useState(0);
  const [bottomTab, setBottomTab] = useState<'similar' | 'creator'>('similar');

  useEffect(() => {
    setIsPlaying(true);
    setProgress(4);
    setQuality(video.is4K ? '4K' : '1080p');
    setVoteState(null);
    setReportOpen(false);
    setReportSubmitted(false);
    setBottomTab('similar');
    setStreamUrl(null);
    setStreamError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const targetSlug = video.slug || video.id;
    if (targetSlug) {
      let cancelled = false;
      setStreamLoading(true);
      fetch(`/api/resolve/pimpbunny?slug=${encodeURIComponent(targetSlug)}`)
        .then(async (r) => {
          const data = await r.json().catch(() => null);
          if (!r.ok || !data?.stream_url) {
            throw new Error(data?.error || `Stream unavailable (${r.status})`);
          }
          return data;
        })
        .then((data) => {
          if (!cancelled) {
            setStreamUrl(data.stream_url);
            setStreamError(null);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setStreamError(err instanceof Error ? err.message : 'Failed to load stream');
          }
        })
        .finally(() => {
          if (!cancelled) setStreamLoading(false);
        });
      return () => { cancelled = true; };
    }
  }, [video.id, video.slug, video.is4K, resolveNonce]);

  useEffect(() => {
    // Never run the simulated mockup timer when a real stream is active or loading
    if (!isPlaying || streamUrl || streamLoading) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 0.35)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, streamUrl, streamLoading]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const totalSeconds = useMemo(() => parseDurationToSeconds(video.duration), [video.duration]);
  const elapsedSeconds = (progress / 100) * totalSeconds;

  const baseUpvotes = video.upvotes ?? Math.max(24, Math.round(video.likes * 0.08));
  const baseDownvotes = video.downvotes ?? Math.max(2, Math.round(baseUpvotes * 0.04));
  const displayUpvotes = baseUpvotes + (voteState === 'up' ? 1 : 0);
  const displayDownvotes = baseDownvotes + (voteState === 'down' ? 1 : 0);

  const tags = useMemo(() => getTagsForVideo(video), [video]);
  const isSaved = !!savedIds[video.id];
  const isFollowing = !!followedCreators[video.creator];

  const upNextVideos = useMemo(
    () => allVideos.filter((v) => v.id !== video.id).slice(0, 6),
    [allVideos, video.id]
  );

  useEffect(() => {
    if (streamUrl || streamLoading || progress < 100) return;
    if (autoplayNext && upNextVideos.length > 0) {
      onSelectVideo(upNextVideos[0]);
    } else {
      setProgress(0);
    }
  }, [progress, autoplayNext, upNextVideos, onSelectVideo, streamUrl, streamLoading]);

  const similarVideos = useMemo(() => {
    const sameCategory = allVideos.filter((v) => v.id !== video.id && v.category === video.category);
    const others = allVideos.filter((v) => v.id !== video.id && v.category !== video.category);
    return [...sameCategory, ...others].slice(0, 10);
  }, [allVideos, video]);

  const creatorVideos = useMemo(() => {
    const byCreator = allVideos.filter((v) => v.creator === video.creator && v.id !== video.id);
    return byCreator.length > 0 ? byCreator : allVideos.filter((v) => v.id !== video.id).slice(0, 5);
  }, [allVideos, video]);

  const creatorInfo = useMemo(
    () => NEWEST_CREATORS.find((c) => c.name === video.creator),
    [video.creator]
  );

  const showToast = (msg: string) => {
    setCopiedToast(msg);
    window.setTimeout(() => setCopiedToast(null), 2200);
  };

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showToast('Link copied to clipboard');
  };

  const handleDownloadSpec = () => {
    showToast(`Downloading ${video.title.slice(0, 26)}... (${quality})`);
  };

  const visibleCreatorSpotlight = useMemo(() => {
    const total = NEWEST_CREATORS.length;
    return [
      NEWEST_CREATORS[creatorSlide % total],
      NEWEST_CREATORS[(creatorSlide + 1) % total],
      NEWEST_CREATORS[(creatorSlide + 2) % total],
    ];
  }, [creatorSlide]);

  const playerSlot = (
    <>
      {streamUrl ? (
        <video
          key={streamUrl}
          src={streamUrl}
          poster={video.posterUrl}
          controls
          autoPlay
          playsInline
          onEnded={() => {
            if (autoplayNext && upNextVideos.length > 0) {
              onSelectVideo(upNextVideos[0]);
            }
          }}
          onError={() => {
            setStreamUrl(null);
            setStreamError('Video playback interrupted. Tap Retry to reload.');
          }}
          className="w-full h-full object-contain bg-black"
        />
      ) : (
        <PlayerViewport
          video={video}
          isPlaying={isPlaying}
          isMuted={isMuted}
          volume={volume}
          progress={progress}
          elapsedSeconds={elapsedSeconds}
          totalSeconds={totalSeconds}
          quality={quality}
          theaterMode={theaterMode}
          isFullscreen={isFullscreen}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStop={() => {
            setIsPlaying(false);
            setProgress(0);
          }}
          onToggleMute={() => setIsMuted((m) => !m)}
          onVolumeChange={setVolume}
          onSeek={setProgress}
          onCycleQuality={() =>
            setQuality((q) => (q === '4K' ? '1080p' : q === '1080p' ? '720p' : '4K'))
          }
          onToggleTheater={() => setTheaterMode((t) => !t)}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}
      {streamLoading && !streamUrl && (
        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-[11px] font-bold text-white/90">
          Resolving stream...
        </div>
      )}
      {!streamLoading && !streamUrl && streamError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 px-4 text-center">
          <p className="text-xs sm:text-sm font-semibold text-white/90">{streamError}</p>
          <button
            type="button"
            onClick={() => setResolveNonce((n) => n + 1)}
            className="px-4 py-2 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            Retry Stream
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-0 pb-6 sm:py-6 space-y-7 sm:space-y-10">
      {/* Toast Notification (clears mobile bottom nav) */}
      {copiedToast && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 px-4 py-3 sm:py-2.5 rounded-[40px] bg-[var(--pb-accent)] text-white text-xs font-bold shadow-lg text-center sm:text-left">
          {copiedToast}
        </div>
      )}

      {/* Theater Mode Player Slot (Full Width when active) */}
      {theaterMode && (
        <div
          ref={playerContainerRef}
          className="relative aspect-video max-h-[75vh] -mx-4 sm:mx-0 sm:w-full rounded-none sm:rounded-[8px] overflow-hidden bg-black border-y sm:border border-[var(--pb-border)]"
        >
          {playerSlot}
        </div>
      )}

      {/* Main 2-Column Layout: 1060px Primary Content + 320px Up Next Sidebar */}
      <div className="flex flex-col lg:flex-row items-start gap-6 sm:gap-7">
        {/* LEFT COLUMN (Primary Content) */}
        <div className="w-full lg:flex-1 min-w-0 max-w-[1060px] space-y-4 sm:space-y-5">
          {/* Standard 16:9 Cinema Player (edge-to-edge on mobile) */}
          {!theaterMode && (
            <div
              ref={playerContainerRef}
              className="relative aspect-video -mx-4 sm:mx-0 sm:w-full rounded-none sm:rounded-[8px] overflow-hidden bg-black border-y sm:border border-[var(--pb-border)]"
            >
              {playerSlot}
            </div>
          )}

          {/* H1 Title + Views/Age Meta */}
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-[30px] leading-[1.15] text-[var(--pb-text-primary)] line-clamp-2">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-[var(--pb-text-muted)] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>{formatCompactNumber(video.views)} views</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{video.age}</span>
              <span aria-hidden="true">·</span>
              <span>{video.is4K ? '4K Ultra HD' : '1080p HD'}</span>
            </div>
          </div>

          {/* Split Action Row: Upvote/Downvote Left | Download, Save, Share Circles Right */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-1">
            <div className="inline-flex items-center rounded-[40px] bg-[var(--pb-surface)] border border-[var(--pb-border)] overflow-hidden tabular-nums">
              <button
                type="button"
                onClick={() => setVoteState((v) => (v === 'up' ? null : 'up'))}
                className={`h-11 sm:h-10 px-4 inline-flex items-center gap-1.5 text-sm font-bold transition-colors cursor-pointer ${
                  voteState === 'up'
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface-hover)]'
                }`}
                aria-label="Upvote video"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{displayUpvotes}</span>
              </button>
              <span className="w-px h-5 bg-[var(--pb-border)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setVoteState((v) => (v === 'down' ? null : 'down'))}
                className={`h-11 sm:h-10 px-4 inline-flex items-center gap-1.5 text-sm font-bold transition-colors cursor-pointer ${
                  voteState === 'down'
                    ? 'bg-[#e72121] text-white'
                    : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface-hover)]'
                }`}
                aria-label="Downvote video"
              >
                <ThumbsDown className="w-4 h-4" />
                <span>{displayDownvotes}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={handleDownloadSpec}
                title="Download Reel"
                aria-label="Download Reel"
                className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleSave(video.id);
                  showToast(isSaved ? 'Removed from saved' : 'Saved to library');
                }}
                title={isSaved ? 'Saved' : 'Save video'}
                aria-label={isSaved ? 'Remove from saved' : 'Save video'}
                className={`w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleShare}
                title="Share link"
                aria-label="Share video link"
                className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Creator Strip: Round Avatar, Bold Pink Name, @handle · N videos, Subscribe Pill */}
          <div className="flex items-center justify-between gap-3 sm:gap-4 py-3 border-y border-[var(--pb-border)]">
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => onSelectCreatorAndGoHome(video.creator)}
                className="w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full overflow-hidden shrink-0 bg-[var(--pb-surface)] ring-2 ring-[var(--pb-border)] hover:ring-[var(--pb-accent)] transition-all cursor-pointer"
                aria-label={`View ${video.creator} profile`}
              >
                <CreatorPortrait
                  seed={creatorInfo?.avatarSeed ?? 2}
                  palette={video.palette}
                  name={video.creator}
                />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectCreatorAndGoHome(video.creator)}
                    className="text-sm sm:text-base font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] transition-colors truncate cursor-pointer"
                  >
                    {video.creator}
                  </button>
                  {creatorInfo?.verified && (
                    <span
                      className="w-4 h-4 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0"
                      title="Verified Creator"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--pb-text-muted)] tabular-nums truncate">
                  {video.creatorHandle} · {creatorInfo?.videoCount ?? 24} videos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleFollow(video.creator)}
              className={`h-11 sm:h-10 px-4 sm:px-6 rounded-[40px] text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                isFollowing
                  ? 'bg-[var(--pb-accent)] text-white hover:bg-[var(--pb-accent-hover)]'
                  : 'border border-[var(--pb-accent)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent)] hover:text-white'
              }`}
            >
              {isFollowing ? 'Subscribed ✓' : 'Subscribe'}
            </button>
          </div>

          {/* Description */}
          <div className="text-sm sm:text-[15px] leading-relaxed text-[var(--pb-text-tertiary)] max-w-[75ch] space-y-2">
            <p>{video.description}</p>
            <p className="text-[var(--pb-text-muted)] text-xs">
              Mastered in {video.is4K ? '4K UHD 24fps' : '1080p 60fps'} · Ad-free creator playback · Studio spatial audio enabled.
            </p>
          </div>

          {/* Categories & Tags */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)] mr-1">
                Categories
              </span>
              {[video.category, '4K Reels', 'Staff Picks'].map((cat, idx) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    idx === 0 ? onSelectCategoryAndGoHome(video.category) : onSearchTagAndGoHome(cat)
                  }
                  className="px-3 py-1 rounded-[6px] text-xs font-bold border border-[var(--pb-border)] text-[var(--pb-text-primary)] hover:border-[var(--pb-accent)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-muted)] mr-1">
                Tags
              </span>
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSearchTagAndGoHome(tag)}
                  className="px-2.5 py-1 rounded-[6px] text-xs border border-[var(--pb-border)] text-[var(--pb-text-tertiary)] hover:border-[var(--pb-accent)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Uploader + Report Row */}
          <div className="flex items-center justify-between py-3 border-t border-[var(--pb-border)] text-xs">
            <div className="flex items-center gap-2 text-[var(--pb-text-muted)]">
              <span className="font-bold uppercase tracking-wider">Uploader</span>
              <button
                type="button"
                onClick={() => onSelectCreatorAndGoHome(video.creator)}
                className="font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
              >
                {video.creatorHandle}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setReportOpen((r) => !r)}
              className="inline-flex items-center gap-1.5 font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] transition-colors cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report this video</span>
            </button>
          </div>

          {reportOpen && (
            <div className="p-4 rounded-xl bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              {reportSubmitted ? (
                <p className="text-[var(--pb-green)] font-bold">
                  Report received. Our moderation team will review this video shortly.
                </p>
              ) : (
                <>
                  <span className="text-[var(--pb-text-tertiary)]">
                    Flag playback issues, broken audio, or copyright concerns on this reel?
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="px-3 py-1.5 rounded-[40px] bg-[var(--pb-surface)] text-[var(--pb-text-primary)] font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportSubmitted(true)}
                      className="px-3.5 py-1.5 rounded-[40px] bg-[var(--pb-accent)] text-white font-bold cursor-pointer"
                    >
                      Submit Report
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* THREADED COMMENTS & REVIEWS SECTION */}
          <CommentSection
            key={video.id}
            video={video}
            onSelectCreator={onSelectCreatorAndGoHome}
            onSelectMemberProfile={onSelectMemberProfile}
          />
        </div>

        {/* RIGHT SIDEBAR (320px): Ad-Free "Up Next" Queue */}
        <aside className="w-full lg:w-[320px] shrink-0 space-y-4" aria-label="Up Next Queue">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--pb-border)]">
            <h2 className="font-display text-lg tracking-wide uppercase text-[var(--pb-text-primary)]">
              UP NEXT
            </h2>
            <button
              type="button"
              onClick={() => setAutoplayNext((a) => !a)}
              className={`px-3 py-1 rounded-[40px] text-xs font-bold transition-colors cursor-pointer ${
                autoplayNext
                  ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                  : 'bg-[var(--pb-surface)] text-[var(--pb-text-muted)]'
              }`}
            >
              Autoplay {autoplayNext ? 'On' : 'Off'}
            </button>
          </div>

          <div className="space-y-3">
            {upNextVideos.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectVideo(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectVideo(item);
                  }
                }}
                className="group flex gap-3 items-start cursor-pointer rounded-[8px] p-1.5 -mx-1.5 hover:bg-[var(--pb-surface)]/45 transition-colors"
              >
                <div className="relative w-36 aspect-video rounded-[6px] overflow-hidden bg-[var(--pb-surface)] shrink-0">
                  <ArtworkThumbnail variant={item.artwork} palette={item.palette} />
                  {item.is4K && (
                    <span className="absolute top-1.5 right-1.5 px-1 py-0.5 rounded-[4px] bg-[var(--pb-accent)] text-white text-[9px] font-bold leading-none">
                      4K
                    </span>
                  )}
                  <span
                    className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold tabular-nums text-white"
                    style={{ backgroundColor: 'var(--pb-badge-scrim)' }}
                  >
                    {item.duration}
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-bold leading-snug text-[var(--pb-text-primary)] group-hover:text-[var(--pb-accent)] transition-colors line-clamp-2">
                    {item.title}
                  </p>
                  <p className="text-xs font-bold text-[var(--pb-accent)] truncate">
                    {item.creator}
                  </p>
                  <p className="text-[11px] text-[var(--pb-text-muted)] tabular-nums">
                    {formatCompactNumber(item.views)} views · {item.age}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* FEATURED CREATORS SPOTLIGHT (Clean replacement for Promoted Models) */}
      <section className="pt-4 border-t border-[var(--pb-border)] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--pb-accent)]" />
            <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
              FEATURED CREATORS
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCreatorSlide((s) => (s - 1 + NEWEST_CREATORS.length) % NEWEST_CREATORS.length)
              }
              aria-label="Previous creators"
              className="w-9 h-9 rounded-full border border-[var(--pb-accent)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCreatorSlide((s) => (s + 1) % NEWEST_CREATORS.length)}
              aria-label="Next creators"
              className="w-9 h-9 rounded-full border border-[var(--pb-accent)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex sm:grid sm:grid-cols-3 overflow-x-auto sm:overflow-visible snap-x snap-mandatory gap-3.5 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar [&>*]:w-[78vw] [&>*]:max-w-[300px] sm:[&>*]:w-auto sm:[&>*]:max-w-none [&>*]:shrink-0 [&>*]:snap-start">
          {visibleCreatorSpotlight.map((creator) => (
            <button
              key={creator.id}
              type="button"
              onClick={() => onSelectCreatorAndGoHome(creator.name)}
              className="group flex items-center gap-3.5 sm:gap-4 p-3 rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] hover:border-[var(--pb-accent)] transition-colors text-left cursor-pointer"
            >
              <div className="w-20 aspect-[1/1.2] rounded-[8px] overflow-hidden shrink-0 bg-[var(--pb-surface)]">
                <CreatorPortrait
                  seed={creator.avatarSeed}
                  palette={creator.palette}
                  name={creator.name}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-[var(--pb-text-primary)] group-hover:text-[var(--pb-accent)] transition-colors truncate">
                    {creator.name}
                  </span>
                  {creator.verified && (
                    <span className="w-4 h-4 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--pb-text-muted)] truncate">{creator.specialty}</p>
                <p className="text-xs font-bold text-[var(--pb-accent)]">View channel →</p>
              </div>
            </button>
          ))}
        </div>

        {/* 3 Dots */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {[0, 1, 2].map((dot) => {
            const active = creatorSlide % 3 === dot;
            return (
              <button
                key={dot}
                type="button"
                onClick={() => setCreatorSlide(dot)}
                aria-label={`Slide ${dot + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  active ? 'w-6 bg-[var(--pb-accent)]' : 'w-2 bg-[var(--pb-border-strong)]'
                }`}
              />
            );
          })}
        </div>
      </section>

      {/* BOTTOM TABBED GRID: Similar Videos | Videos by [Creator] */}
      <section className="pt-4 border-t border-[var(--pb-border)] space-y-5">
        <div className="flex items-center gap-5 sm:gap-6 border-b border-[var(--pb-border)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setBottomTab('similar')}
            className={`pb-3 font-display text-lg sm:text-xl tracking-wide uppercase transition-colors cursor-pointer border-b-2 -mb-px whitespace-nowrap shrink-0 ${
              bottomTab === 'similar'
                ? 'border-[var(--pb-accent)] text-[var(--pb-accent)]'
                : 'border-transparent text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            Similar Videos
          </button>
          <button
            type="button"
            onClick={() => setBottomTab('creator')}
            className={`pb-3 font-display text-lg sm:text-xl tracking-wide uppercase transition-colors cursor-pointer border-b-2 -mb-px whitespace-nowrap shrink-0 ${
              bottomTab === 'creator'
                ? 'border-[var(--pb-accent)] text-[var(--pb-accent)]'
                : 'border-transparent text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            Videos by {video.creator}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-[14px] gap-y-[2px] sm:gap-y-[20px]">
          {(bottomTab === 'similar' ? similarVideos : creatorVideos).map((item) => (
            <VideoCard
              key={item.id}
              video={item}
              isLiked={!!likedIds[item.id]}
              onToggleLike={onToggleLike}
              onSelectVideo={onSelectVideo}
              onSelectCreator={onSelectCreatorAndGoHome}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

interface PlayerViewportProps {
  video: VideoItem;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  progress: number;
  elapsedSeconds: number;
  totalSeconds: number;
  quality: '4K' | '1080p' | '720p';
  theaterMode: boolean;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onVolumeChange: (v: number) => void;
  onSeek: (p: number) => void;
  onCycleQuality: () => void;
  onToggleTheater: () => void;
  onToggleFullscreen: () => void;
}

const PlayerViewport: React.FC<PlayerViewportProps> = ({
  video,
  isPlaying,
  isMuted,
  volume,
  progress,
  elapsedSeconds,
  totalSeconds,
  quality,
  theaterMode,
  isFullscreen,
  onTogglePlay,
  onStop,
  onToggleMute,
  onVolumeChange,
  onSeek,
  onCycleQuality,
  onToggleTheater,
  onToggleFullscreen,
}) => {
  return (
    <>
      <div
        className={`w-full h-full transition-transform duration-1000 ${
          isPlaying ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        {video.posterUrl ? (
          <img src={video.posterUrl} alt={video.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        ) : (
          <ArtworkThumbnail variant={video.artwork} palette={video.palette} title={video.title} />
        )}
      </div>

      {/* Centered 64px Ringed Play Button */}
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors cursor-pointer group"
      >
        <span
          className={`w-16 h-16 rounded-full border-2 border-white/80 bg-black/50 text-white flex items-center justify-center backdrop-blur-sm transition-all ${
            isPlaying ? 'opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100' : 'opacity-100'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-7 h-7 fill-current" />
          ) : (
            <Play className="w-7 h-7 fill-current ml-1" />
          )}
        </span>
      </button>

      {/* Bottom Control Bar */}
      <div
        className="absolute inset-x-0 bottom-0 px-3 sm:px-4 pt-8 pb-2.5 sm:pb-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Accent Progress Timeline */}
        <input
          type="range"
          min={0}
          max={100}
          step={0.25}
          value={progress}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek video timeline"
          className="w-full h-2 sm:h-1.5 accent-[#f261b8] cursor-pointer mb-2 sm:mb-2.5 block"
        />

        <div className="flex items-center justify-between gap-2 sm:gap-3 text-white text-xs tabular-nums">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="p-2 -m-1 hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              type="button"
              onClick={onStop}
              aria-label="Stop and reset"
              className="hidden sm:inline-flex p-1.5 hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="p-2 -m-1 hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="hidden sm:block w-16 h-1 accent-[#f261b8] cursor-pointer"
              />
            </div>

            <span className="text-white/90 text-[11px] sm:text-xs ml-1">
              {video.isLive
                ? 'LIVE'
                : `${formatSeconds(elapsedSeconds)} / ${formatSeconds(totalSeconds)}`}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onCycleQuality}
              className="px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-[5px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white font-bold text-[11px] transition-colors cursor-pointer"
              title="Switch stream quality"
            >
              {quality}
            </button>

            <button
              type="button"
              onClick={onToggleTheater}
              aria-label={theaterMode ? 'Exit theater mode' : 'Theater mode'}
              title={theaterMode ? 'Default view' : 'Theater mode'}
              className={`hidden lg:inline-flex p-1.5 hover:text-[var(--pb-accent)] transition-colors cursor-pointer ${
                theaterMode ? 'text-[var(--pb-accent)]' : ''
              }`}
            >
              <RectangleHorizontal className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="p-2 -m-1 hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
