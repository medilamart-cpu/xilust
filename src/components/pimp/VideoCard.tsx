"use client";
import React from 'react';
import { Eye, Heart, Play } from 'lucide-react';
import { VideoItem, formatCompactNumber } from '../../data/pimp-catalog';
import { ArtworkThumbnail } from './ArtworkThumbnail';

interface VideoCardProps {
  video: VideoItem;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectCreator: (creatorName: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  isLiked,
  onToggleLike,
  onSelectVideo,
  onSelectCreator,
}) => {
  const displayLikes = video.likes + (isLiked ? 1 : 0);

  return (
    <article className="group flex flex-col">
      {/* 16:9–1.9:1 Thumbnail Container (6px mobile / 8px desktop radius) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectVideo(video)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectVideo(video);
          }
        }}
        aria-label={`Play ${video.title}`}
        className="relative aspect-[1.82/1] sm:aspect-video w-full rounded-[6px] sm:rounded-[8px] overflow-hidden bg-[var(--pb-surface)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
      >
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          {video.posterUrl ? (
            <img
              src={video.posterUrl}
              alt={video.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ArtworkThumbnail variant={video.artwork} palette={video.palette} title={video.title} />
          )}
        </div>

        {/* Accent Tint Hover Overlay */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
          style={{ backgroundColor: 'var(--pb-accent-tint)' }}
        />

        {/* Subtle Center Play Indicator on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
          <span className="w-11 h-11 rounded-full bg-[var(--pb-accent)]/90 text-white flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </span>
        </div>

        {/* Optional 4K Badge Top-Right (5px radius) */}
        {video.is4K && (
          <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 px-1.5 py-0.5 rounded-[5px] text-[10px] sm:text-[11px] font-bold leading-none bg-[var(--pb-accent)] text-white tracking-wide">
            4K
          </span>
        )}

        {/* Duration / Live Badge Bottom-Right (5px radius) */}
        <span
          className={`absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 px-1.5 py-0.5 rounded-[5px] text-[11px] sm:text-[12px] font-bold leading-tight tabular-nums text-white ${
            video.isLive ? 'bg-[#e72121]' : ''
          }`}
          style={!video.isLive ? { backgroundColor: 'var(--pb-badge-scrim)' } : undefined}
        >
          {video.duration}
        </span>
      </div>

      {/* Card Info: 3px thumbnail-to-title, 2px title-to-metadata, 20px rows on mobile */}
      <div className="pt-[3px] sm:pt-2.5 flex flex-col gap-[2px] sm:gap-1 min-w-0">
        <button
          type="button"
          onClick={() => onSelectVideo(video)}
          className="text-left h-[20px] leading-[20px] px-[1px] sm:px-0 sm:h-auto text-[14px] sm:text-[16px] font-bold sm:leading-snug text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors truncate cursor-pointer"
          title={video.title}
        >
          {video.title}
        </button>

        {/* Mobile: Single 20px metadata row (Creator · Views · Likes) | Desktop: Creator row + Metadata row */}
        <div className="flex sm:flex-col items-center sm:items-start gap-1.5 sm:gap-1 h-[20px] leading-[20px] px-[1px] sm:px-0 sm:h-auto sm:leading-normal min-w-0">
          <button
            type="button"
            onClick={() => onSelectCreator(video.creator)}
            className="text-left text-[12px] sm:text-[13px] font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] transition-colors truncate max-w-[46%] sm:max-w-full sm:w-fit cursor-pointer sm:py-0.5 shrink-0"
          >
            {video.creator}
          </button>

          <span aria-hidden="true" className="sm:hidden text-[11px] text-[var(--pb-text-muted)] shrink-0">
            ·
          </span>

          {/* Unboxed Metadata Row (11-12px muted, tabular numerals) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 text-[11px] sm:text-[12px] text-[var(--pb-text-muted)] tabular-nums truncate min-w-0">
            <span className="inline-flex items-center gap-1 shrink-0">
              <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span>{formatCompactNumber(video.views)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onToggleLike(video.id)}
              aria-label={isLiked ? `Unlike ${video.title}` : `Like ${video.title}`}
              className={`inline-flex items-center gap-1 sm:py-1.5 sm:-my-1.5 px-1 -mx-1 transition-colors cursor-pointer shrink-0 ${
                isLiked ? 'text-[var(--pb-accent)] font-bold' : 'hover:text-[var(--pb-text-primary)]'
              }`}
            >
              <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{formatCompactNumber(displayLikes)}</span>
            </button>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline truncate">{video.age}</span>
          </div>
        </div>
      </div>
    </article>
  );
};
