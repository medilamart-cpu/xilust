"use client";
import React from 'react';
import { Check } from 'lucide-react';
import { CreatorItem } from '../../data/pimp-catalog';
import { CreatorPortrait } from './ArtworkThumbnail';

interface CreatorCardProps {
  creator: CreatorItem;
  isSelected: boolean;
  onSelectCreator: (creatorName: string) => void;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({
  creator,
  isSelected,
  onSelectCreator,
}) => {
  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onSelectCreator(creator.name)}
        aria-pressed={isSelected}
        className={`relative aspect-[100/126] w-full rounded-[8px] overflow-hidden bg-[var(--pb-surface)] cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)] ${
          isSelected ? 'ring-2 ring-[var(--pb-accent)]' : ''
        }`}
      >
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          <CreatorPortrait
            seed={creator.avatarSeed}
            palette={creator.palette}
            name={creator.name}
          />
        </div>
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
          style={{ backgroundColor: 'var(--pb-accent-tint)' }}
        />
      </button>

      <div className="pt-2 sm:pt-2.5 flex flex-col gap-0.5 min-w-0">
        <button
          type="button"
          onClick={() => onSelectCreator(creator.name)}
          className="flex items-center gap-1.5 text-left cursor-pointer group/name py-0.5"
        >
          <span className="text-sm sm:text-[16px] font-bold text-[var(--pb-text-primary)] group-hover/name:text-[var(--pb-accent)] transition-colors truncate">
            {creator.name}
          </span>
          {creator.verified && (
            <span
              className="w-4 h-4 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0"
              title="Verified Creator"
              aria-label="Verified Creator"
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          )}
        </button>

        <p className="text-[11px] sm:text-[12px] text-[var(--pb-text-muted)] tabular-nums truncate">
          {creator.videoCount} videos · {creator.totalViews} views
        </p>
      </div>
    </article>
  );
};
