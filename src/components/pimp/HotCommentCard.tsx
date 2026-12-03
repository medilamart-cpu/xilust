"use client";
import React from 'react';
import { Heart, MessageSquare } from 'lucide-react';
import { HotCommentItem, formatCompactNumber } from '../../data/pimp-catalog';
import { ArtworkThumbnail } from './ArtworkThumbnail';

interface HotCommentCardProps {
  item: HotCommentItem;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onOpenVideo: (videoId: string) => void;
}

export const HotCommentCard: React.FC<HotCommentCardProps> = ({
  item,
  isLiked,
  onToggleLike,
  onOpenVideo,
}) => {
  const displayLikes = item.likes + (isLiked ? 1 : 0);

  return (
    <article className="group flex flex-col">
      {/* 16:9 Tile with 24px-radius Scrim Comment Bubble */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenVideo(item.videoId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenVideo(item.videoId);
          }
        }}
        aria-label={`Open discussion on ${item.videoTitle}`}
        className="relative aspect-video w-full rounded-[8px] overflow-hidden bg-[var(--pb-surface)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
      >
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          <ArtworkThumbnail variant={item.artwork} palette={item.palette} title={item.videoTitle} />
        </div>

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

        {/* Duration Pill Top-Right */}
        <span
          className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded-[5px] text-[12px] font-bold leading-tight tabular-nums text-white"
          style={{ backgroundColor: 'var(--pb-badge-scrim)' }}
        >
          {item.duration}
        </span>

        {/* 24px-Radius Scrim Comment Bubble Overlay */}
        <div className="absolute inset-x-2.5 bottom-2.5 p-2.5 rounded-[24px] backdrop-blur-md border border-white/10 flex items-start gap-2.5"
          style={{ backgroundColor: 'var(--pb-comment-bubble)' }}
        >
          <span
            className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold text-white"
            style={{ backgroundColor: item.commenterColor }}
          >
            {item.commenterInitials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[var(--pb-accent)] leading-tight truncate">
              {item.commenterName}
            </p>
            <p className="text-[12px] text-[#f2f2f2] leading-snug line-clamp-2 mt-0.5">
              {item.commentText}
            </p>
          </div>
        </div>
      </div>

      {/* Beneath Card: Like Count + Discussion Link */}
      <div className="pt-2 flex items-center justify-between gap-2 text-[12px] text-[var(--pb-text-muted)] tabular-nums">
        <button
          type="button"
          onClick={() => onToggleLike(item.id)}
          className={`inline-flex items-center gap-1.5 py-1.5 -my-1.5 px-1.5 -mx-1.5 transition-colors cursor-pointer shrink-0 ${
            isLiked ? 'text-[var(--pb-accent)] font-bold' : 'hover:text-[var(--pb-text-primary)]'
          }`}
          aria-label={`Like comment by ${item.commenterName}`}
        >
          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
          <span>{formatCompactNumber(displayLikes)}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenVideo(item.videoId)}
          className="inline-flex items-center gap-1 py-1.5 -my-1.5 hover:text-[var(--pb-accent)] transition-colors cursor-pointer truncate max-w-[72%]"
        >
          <MessageSquare className="w-3 h-3 shrink-0" />
          <span className="truncate">{item.videoTitle}</span>
        </button>
      </div>
    </article>
  );
};
