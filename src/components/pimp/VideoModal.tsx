"use client";
import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  Eye,
  Bookmark,
  Check,
  Send,
} from 'lucide-react';
import { VideoItem, formatCompactNumber } from '../../data/pimp-catalog';
import { ArtworkThumbnail } from './ArtworkThumbnail';

interface CommentEntry {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface VideoModalProps {
  video: VideoItem | null;
  isLiked: boolean;
  isSaved: boolean;
  isFollowing: boolean;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleFollow: (creator: string) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  video,
  isLiked,
  isSaved,
  isFollowing,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(18);
  const [quality, setQuality] = useState<'4K' | '1080p'>('4K');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<CommentEntry[]>([]);

  useEffect(() => {
    if (!video) return;
    setIsPlaying(true);
    setProgress(14);
    setQuality(video.is4K ? '4K' : '1080p');
    setComments([
      {
        id: 'c1',
        author: 'Aris V.',
        text: `The pacing and color work on "${video.title}" are remarkably clean.`,
        time: '2h ago',
      },
      {
        id: 'c2',
        author: 'Mina K.',
        text: `Always excited whenever ${video.creator} drops a new ${video.category.toLowerCase()} piece.`,
        time: '45m ago',
      },
    ]);
  }, [video]);

  useEffect(() => {
    if (!video || !isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 0.6));
    }, 250);
    return () => window.clearInterval(timer);
  }, [video, isPlaying]);

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setComments((prev) => [
      {
        id: `c-${Date.now()}`,
        author: 'Studio Guest',
        text: trimmed,
        time: 'Just now',
      },
      ...prev,
    ]);
    setCommentText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[828px] rounded-[30px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Close Bar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-[var(--pb-accent)] text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Simulated 16:9 Cinema Player */}
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          <div
            className={`w-full h-full transition-transform duration-700 ${
              isPlaying ? 'scale-[1.03]' : 'scale-100'
            }`}
          >
            <ArtworkThumbnail variant={video.artwork} palette={video.palette} title={video.title} />
          </div>

          {/* Interactive Play/Pause Tap Target */}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors cursor-pointer"
          >
            {!isPlaying && (
              <span className="w-16 h-16 rounded-full bg-[var(--pb-accent)] text-white flex items-center justify-center shadow-xl">
                <Play className="w-7 h-7 fill-current ml-1" />
              </span>
            )}
          </button>

          {/* Player Controls Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
            {/* Scrubber */}
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Seek video timeline"
              className="w-full h-1.5 accent-[#f261b8] cursor-pointer mb-3"
            />
            <div className="flex items-center justify-between text-white text-xs tabular-nums">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span>
                  {video.isLive ? 'LIVE STREAM' : `${Math.round(progress)}% · ${video.duration}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuality((q) => (q === '4K' ? '1080p' : '4K'))}
                  className="px-2 py-0.5 rounded-[5px] bg-[var(--pb-accent)] text-white font-bold text-[11px] cursor-pointer"
                >
                  {quality}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Video Details + Actions */}
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[var(--pb-text-muted)] tabular-nums">
                <span>{video.category}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {formatCompactNumber(video.views)} views
                </span>
                <span>·</span>
                <span>{video.age}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-[28px] leading-tight text-[var(--pb-text-primary)]">
                {video.title}
              </h2>
              <p className="text-sm text-[var(--pb-text-tertiary)] leading-relaxed">
                {video.description}
              </p>
            </div>

            {/* Action Pills */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleLike(video.id)}
                className={`h-10 px-4 rounded-[40px] inline-flex items-center gap-1.5 text-sm font-bold transition-colors cursor-pointer tabular-nums ${
                  isLiked
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{formatCompactNumber(video.likes + (isLiked ? 1 : 0))}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                aria-label="Save reel"
                className={`h-10 px-4 rounded-[40px] inline-flex items-center gap-1.5 text-sm font-bold transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Creator Row */}
          <div className="flex items-center justify-between py-3 px-4 rounded-2xl bg-[var(--pb-input-bg)] border border-[var(--pb-border)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--pb-accent)] text-white font-display text-lg flex items-center justify-center">
                {video.creator
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--pb-text-primary)]">{video.creator}</p>
                <p className="text-xs text-[var(--pb-text-muted)]">{video.creatorHandle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleFollow(video.creator)}
              className={`h-9 px-4 rounded-[40px] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isFollowing
                  ? 'bg-[var(--pb-surface)] text-[var(--pb-accent)] border border-[var(--pb-accent)]'
                  : 'bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white'
              }`}
            >
              {isFollowing && <Check className="w-3.5 h-3.5" />}
              <span>{isFollowing ? 'Following' : 'Follow Creator'}</span>
            </button>
          </div>

          {/* Discussion / Comments */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[var(--pb-text-primary)]">
              Comments ({comments.length})
            </h3>
            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a constructive note on cinematography, pacing, or audio..."
                className="flex-1 h-10 px-4 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>

            <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-2xl bg-[var(--pb-input-bg)] border border-[var(--pb-border)]"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-[var(--pb-accent)]">{c.author}</span>
                    <span className="text-[var(--pb-text-muted)]">{c.time}</span>
                  </div>
                  <p className="text-sm text-[var(--pb-text-primary)]">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
