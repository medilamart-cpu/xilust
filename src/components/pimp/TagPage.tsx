"use client";
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ArrowLeft,
  SlidersHorizontal,
} from 'lucide-react';
import {
  VideoItem,
  getCategoryCatalogCounts,
  getTagCatalogCounts,
  parseDurationMinutes,
  videoMatchesTag,
} from '../../data/pimp-catalog';
import { VideoCard } from './VideoCard';

export type TagSortOption = 'recent' | 'viewed' | 'rated' | '4k';

interface TagPageProps {
  activeTag: string;
  listingKind?: 'tag' | 'category' | 'videos';
  initialSort?: TagSortOption;
  allVideos: VideoItem[];
  likedIds: Record<string, boolean>;
  onBackHome: () => void;
  onSelectTag: (tag: string) => void;
  onSelectCategoryPage?: (category: string) => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectCreator: (creatorName: string) => void;
  onToggleLike: (id: string) => void;
}

const PAGE_SIZE = 12;
const INITIAL_VISIBLE_TAGS = 15;
const MAX_DURATION = 30;
const DURATION_TICKS = [0, 5, 10, 15, 20, 25, 30];

const SORT_OPTIONS: { id: TagSortOption; label: string }[] = [
  { id: 'recent', label: 'Most Recent' },
  { id: 'viewed', label: 'Most Viewed' },
  { id: 'rated', label: 'Best Rated' },
  { id: '4k', label: '4K Featured' },
];

const DURATION_PRESETS = [
  { label: 'Any duration (0–30m)', min: 0, max: MAX_DURATION },
  { label: 'Under 5 min', min: 0, max: 5 },
  { label: '5–15 min', min: 5, max: 15 },
  { label: '15+ min', min: 15, max: MAX_DURATION },
];

export const TagPage: React.FC<TagPageProps> = ({
  activeTag,
  listingKind = 'tag',
  initialSort = 'recent',
  allVideos,
  likedIds,
  onBackHome,
  onSelectTag,
  onSelectCategoryPage,
  onSelectVideo,
  onSelectCreator,
  onToggleLike,
}) => {
  const [sortBy, setSortBy] = useState<TagSortOption>(initialSort);
  const [minDuration, setMinDuration] = useState(0);
  const [maxDuration, setMaxDuration] = useState(MAX_DURATION);
  const [durationMenuOpen, setDurationMenuOpen] = useState(false);
  const [mobileSortMenuOpen, setMobileSortMenuOpen] = useState(false);
  const [mobileDurationMenuOpen, setMobileDurationMenuOpen] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [draggingHandle, setDraggingHandle] = useState<'min' | 'max' | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const durationMenuRef = useRef<HTMLDivElement>(null);
  const mobileSortMenuRef = useRef<HTMLDivElement>(null);
  const mobileDurationMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSortBy(initialSort);
  }, [initialSort, activeTag, listingKind]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTag, listingKind, sortBy, minDuration, maxDuration]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (durationMenuRef.current && !durationMenuRef.current.contains(target)) {
        setDurationMenuOpen(false);
      }
      if (mobileSortMenuRef.current && !mobileSortMenuRef.current.contains(target)) {
        setMobileSortMenuOpen(false);
      }
      if (mobileDurationMenuRef.current && !mobileDurationMenuRef.current.contains(target)) {
        setMobileDurationMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDurationMenuOpen(false);
        setMobileSortMenuOpen(false);
        setMobileDurationMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!draggingHandle) return;

    const updateFromClientX = (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const stepped = Math.round(ratio * MAX_DURATION);

      if (draggingHandle === 'min') {
        setMinDuration((prev) => {
          const next = Math.min(stepped, maxDuration - 1);
          return Math.max(0, next === prev ? prev : next);
        });
      } else {
        setMaxDuration((prev) => {
          const next = Math.max(stepped, minDuration + 1);
          return Math.min(MAX_DURATION, next === prev ? prev : next);
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updateFromClientX(e.clientX);
    };

    const onPointerUp = () => {
      setDraggingHandle(null);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [draggingHandle, minDuration, maxDuration]);

  const categoryDirectory = useMemo(() => getCategoryCatalogCounts(allVideos), [allVideos]);

  const tagDirectory = useMemo(() => {
    const base = getTagCatalogCounts(allVideos);
    if (listingKind === 'tag') {
      const hasActive = base.some((item) => item.tag.toLowerCase() === activeTag.toLowerCase());
      if (!hasActive && activeTag.trim()) {
        const activeCount = allVideos.filter((v) => videoMatchesTag(v, activeTag)).length;
        return [{ tag: activeTag, count: activeCount }, ...base];
      }
    }
    return base;
  }, [allVideos, activeTag, listingKind]);

  const visibleSidebarTags = showAllTags
    ? tagDirectory
    : tagDirectory.slice(0, INITIAL_VISIBLE_TAGS);

  const visibleMobileChips = useMemo(() => {
    const categoryChips = categoryDirectory.map((item) => ({
      ...item,
      kind: 'category' as const,
    }));
    const tagChips = tagDirectory.map((item) => ({
      ...item,
      kind: 'tag' as const,
    }));

    if (listingKind === 'category') {
      const combined = [...categoryChips, ...tagChips];
      return showAllTags ? combined : combined.slice(0, INITIAL_VISIBLE_TAGS);
    }

    if (showAllTags) return tagChips;
    const top = tagChips.slice(0, INITIAL_VISIBLE_TAGS);
    const activeInTop = top.some((item) => item.tag.toLowerCase() === activeTag.toLowerCase());
    if (activeInTop) return top;
    const activeEntry = tagChips.find(
      (item) => item.tag.toLowerCase() === activeTag.toLowerCase()
    );
    return activeEntry ? [activeEntry, ...top.slice(0, INITIAL_VISIBLE_TAGS - 1)] : top;
  }, [categoryDirectory, tagDirectory, showAllTags, activeTag, listingKind]);

  const totalMobileChipCount =
    listingKind === 'category'
      ? categoryDirectory.length + tagDirectory.length
      : tagDirectory.length;

  const filteredAndSortedVideos = useMemo(() => {
    const matched = allVideos.filter((v) => {
      if (listingKind === 'category') {
        if (activeTag.toLowerCase() !== 'all' && v.category.toLowerCase() !== activeTag.toLowerCase()) {
          return false;
        }
      } else if (listingKind === 'tag' && !videoMatchesTag(v, activeTag)) {
        return false;
      }
      if (sortBy === '4k' && !v.is4K) return false;
      const mins = parseDurationMinutes(v.duration);
      if (mins < minDuration) return false;
      if (maxDuration < MAX_DURATION && mins > maxDuration) return false;
      return true;
    });

    if (sortBy === 'viewed') {
      return [...matched].sort((a, b) => b.views - a.views);
    }
    if (sortBy === 'rated') {
      return [...matched].sort((a, b) => {
        const rateA = a.likes / Math.max(1, a.views);
        const rateB = b.likes / Math.max(1, b.views);
        return rateB - rateA;
      });
    }
    if (sortBy === '4k') {
      return [...matched].sort((a, b) => Number(b.is4K) - Number(a.is4K) || b.views - a.views);
    }
    return matched;
  }, [allVideos, activeTag, listingKind, sortBy, minDuration, maxDuration]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedVideos.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVideos = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSortedVideos.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedVideos, safePage]);

  const durationSummary = useMemo(() => {
    if (minDuration === 0 && maxDuration === MAX_DURATION) return 'Any duration';
    if (minDuration === 0 && maxDuration === 5) return 'Under 5 min';
    if (minDuration === 5 && maxDuration === 15) return '5–15 min';
    if (minDuration === 15 && maxDuration === MAX_DURATION) return '15+ min';
    return `${minDuration}–${maxDuration}${maxDuration === MAX_DURATION ? '+' : ''} min`;
  }, [minDuration, maxDuration]);

  const applyDurationPreset = (min: number, max: number) => {
    setMinDuration(min);
    setMaxDuration(max);
    setDurationMenuOpen(false);
    setMobileDurationMenuOpen(false);
  };

  const activeSortLabel = SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Most Recent';

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const clickedMin = Math.round(ratio * MAX_DURATION);
    const distToMin = Math.abs(clickedMin - minDuration);
    const distToMax = Math.abs(clickedMin - maxDuration);
    if (distToMin <= distToMax) {
      setMinDuration(Math.min(clickedMin, maxDuration - 1));
    } else {
      setMaxDuration(Math.max(clickedMin, minDuration + 1));
    }
  };

  const minPct = (minDuration / MAX_DURATION) * 100;
  const maxPct = (maxDuration / MAX_DURATION) * 100;

  return (
    <div className="w-full max-w-[1440px] mx-auto px-[7px] sm:px-6 lg:px-8 py-3 sm:py-7 space-y-3 sm:space-y-5">
      {/* Subtle Top Back Link + Centered Single-Line Display H1 */}
      <div className="relative flex flex-col items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="self-start lg:absolute lg:left-0 lg:top-1 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <h1 className="font-display text-[22px] sm:text-[30px] leading-tight tracking-wide uppercase text-center text-[var(--pb-text-primary)] truncate max-w-full px-2">
          {activeTag}
        </h1>
      </div>

      {/* MOBILE COMPACT CONTROLS (< lg): Sort ▾ + Duration ▾ + Horizontal Tag Chips + Show More */}
      <div className="lg:hidden space-y-2.5">
        {/* Centered Sort & Duration Dropdown Triggers */}
        <div className="flex items-center justify-center gap-4">
          {/* Sort Dropdown */}
          <div ref={mobileSortMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMobileSortMenuOpen((prev) => !prev);
                setMobileDurationMenuOpen(false);
              }}
              aria-expanded={mobileSortMenuOpen}
              className={`h-7 px-2.5 rounded-[6px] border text-[12px] font-bold uppercase tracking-wide text-[var(--pb-accent)] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                mobileSortMenuOpen
                  ? 'border-[var(--pb-border-strong)] bg-[var(--pb-surface)]'
                  : 'border-transparent hover:bg-[var(--pb-surface)]'
              }`}
            >
              <span>{activeSortLabel}</span>
              <span className="text-[9px] leading-none" aria-hidden="true">
                {mobileSortMenuOpen ? '▲' : '▼'}
              </span>
            </button>

            {mobileSortMenuOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-1.5 w-44 py-1.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-2xl z-40">
                {SORT_OPTIONS.map((opt) => {
                  const selected = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.id);
                        setMobileSortMenuOpen(false);
                      }}
                      className={`w-full text-center px-3 py-2 text-[12px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                        selected
                          ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                          : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Duration Dropdown */}
          <div ref={mobileDurationMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMobileDurationMenuOpen((prev) => !prev);
                setMobileSortMenuOpen(false);
              }}
              aria-expanded={mobileDurationMenuOpen}
              className={`h-7 px-2.5 rounded-[6px] border text-[12px] font-bold uppercase tracking-wide text-[var(--pb-accent)] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                mobileDurationMenuOpen
                  ? 'border-[var(--pb-border-strong)] bg-[var(--pb-surface)]'
                  : 'border-transparent hover:bg-[var(--pb-surface)]'
              }`}
            >
              <span>{durationSummary}</span>
              <span className="text-[9px] leading-none" aria-hidden="true">
                {mobileDurationMenuOpen ? '▲' : '▼'}
              </span>
            </button>

            {mobileDurationMenuOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-1.5 w-48 py-1.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-2xl z-40">
                {DURATION_PRESETS.map((preset) => {
                  const selected = minDuration === preset.min && maxDuration === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyDurationPreset(preset.min, preset.max)}
                      className={`w-full text-center px-3 py-2 text-[12px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                        selected
                          ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                          : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Scrollable Tag / Category Pills (hidden on general Videos mode so mobile stays ultra-clean) */}
        {listingKind !== 'videos' && (
          <>
            <div
              className={
                showAllTags
                  ? 'flex flex-wrap items-center justify-center gap-1.5'
                  : 'flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5'
              }
            >
              {visibleMobileChips.map(({ tag, count, kind }) => {
                const isSelected =
                  kind === listingKind && tag.toLowerCase() === activeTag.toLowerCase();
                return (
                  <button
                    key={`${kind}-${tag}`}
                    type="button"
                    onClick={() => {
                      if (kind === 'category' && onSelectCategoryPage) {
                        onSelectCategoryPage(tag);
                      } else {
                        onSelectTag(tag);
                      }
                    }}
                    className={`h-7 px-3 rounded-full text-[12px] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--pb-accent)] text-white font-bold'
                        : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] font-medium'
                    }`}
                  >
                    <span>{tag}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected ? 'text-white/85' : 'text-[var(--pb-text-muted)]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Outlined Show More / Show Less Pill */}
            {totalMobileChipCount > INITIAL_VISIBLE_TAGS && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllTags((prev) => !prev)}
                  className="h-7 px-4 rounded-full border border-[var(--pb-accent)] text-[12px] font-bold text-[var(--pb-accent)] hover:bg-[var(--pb-accent-tint)] transition-colors cursor-pointer"
                >
                  {showAllTags ? 'Show Less' : 'Show More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Main 2-Column Split: 4-Col Video Grid Left | 300px Filter & Tag Directory Sidebar Right (Desktop) */}
      <div className="flex flex-col lg:flex-row items-start gap-7 lg:gap-8">
        {/* LEFT COLUMN */}
        <div className="flex-1 min-w-0 w-full space-y-3 sm:space-y-5">
          {/* Desktop Sort Row + Right-Aligned Duration Dropdown Pill */}
          <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pb-border)] pb-2.5">
            <div className="flex flex-wrap items-center gap-6 text-[13px]">
              {SORT_OPTIONS.map((tab) => {
                const isActive = sortBy === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortBy(tab.id)}
                    className={`relative pb-2.5 -mb-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[var(--pb-accent)] border-b-2 border-[var(--pb-accent)]'
                        : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Duration Filter Dropdown Pill */}
            <div ref={durationMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setDurationMenuOpen((prev) => !prev)}
                aria-expanded={durationMenuOpen}
                className="h-8 px-3.5 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-xs font-bold text-[var(--pb-text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap tabular-nums"
              >
                <SlidersHorizontal className="w-3 h-3 text-[var(--pb-accent)]" />
                <span>{durationSummary}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--pb-text-muted)] transition-transform ${
                    durationMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {durationMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 py-1.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-40">
                  {DURATION_PRESETS.map((preset) => {
                    const selected = minDuration === preset.min && maxDuration === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyDurationPreset(preset.min, preset.max)}
                        className={`w-full text-left px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                            : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 1-Col Mobile (tight 2px rhythm) / 2-Col SM / 4-Col Desktop Video Grid (Zero Ads) */}
          {paginatedVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-[12px] gap-y-[2px] sm:gap-y-[20px]">
              {paginatedVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isLiked={!!likedIds[video.id]}
                  onToggleLike={onToggleLike}
                  onSelectVideo={onSelectVideo}
                  onSelectCreator={onSelectCreator}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 px-6 rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] text-center space-y-3">
              <p className="font-display text-2xl text-[var(--pb-text-primary)]">
                No videos match this filter
              </p>
              <p className="text-sm text-[var(--pb-text-muted)]">
                No “{activeTag}” reels were found between {minDuration} and {maxDuration} minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMinDuration(0);
                    setMaxDuration(MAX_DURATION);
                    setSortBy('recent');
                  }}
                  className="h-9 px-5 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset duration &amp; sort
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="h-9 px-5 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] text-xs font-bold transition-colors cursor-pointer"
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}

          {/* Pager: 36px Circles + Right-Aligned Tabular Count */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="hidden sm:block w-28" aria-hidden="true" />

            <nav className="flex items-center justify-center gap-1.5" aria-label="Tag results pagination">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const isCurrent = page === safePage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`w-9 h-9 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--pb-accent)] text-white'
                        : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>

            <p className="text-xs font-bold text-[var(--pb-text-muted)] tabular-nums sm:w-28 sm:text-right">
              {filteredAndSortedVideos.length}{' '}
              {filteredAndSortedVideos.length === 1 ? 'video' : 'videos'}
            </p>
          </div>
        </div>

        {/* RIGHT SIDEBAR (300px on lg+, left-bordered; hidden on mobile in favor of compact top controls) */}
        <aside
          aria-label="Duration and tag filters"
          className="hidden lg:block w-[300px] shrink-0 border-l border-[var(--pb-border)] pl-6 space-y-5"
        >
          {/* 1. Two-Handle Duration Range Slider (0–30 minutes) */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-[var(--pb-text-primary)]">Duration</span>
              <span className="text-xs text-[var(--pb-text-muted)]">minutes</span>
            </div>

            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-bold text-[var(--pb-accent)]">
                {minDuration} – {maxDuration}
                {maxDuration === MAX_DURATION ? '+' : ''} min
              </span>
              {(minDuration > 0 || maxDuration < MAX_DURATION) && (
                <button
                  type="button"
                  onClick={() => applyDurationPreset(0, MAX_DURATION)}
                  className="text-[11px] font-bold text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Interactive Two-Handle Track */}
            <div className="pt-2 pb-1 px-2">
              <div
                ref={trackRef}
                onClick={handleTrackClick}
                className="relative h-1 rounded-full bg-[var(--pb-surface)] cursor-pointer select-none touch-none"
              >
                {/* Accent Range Fill */}
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-[var(--pb-accent)]"
                  style={{
                    left: `${minPct}%`,
                    width: `${Math.max(0, maxPct - minPct)}%`,
                  }}
                />

                {/* Minimum Handle (20px Ringed Knob) */}
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Minimum duration in minutes"
                  aria-valuemin={0}
                  aria-valuemax={maxDuration - 1}
                  aria-valuenow={minDuration}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('min');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      setMinDuration((v) => Math.min(v + 1, maxDuration - 1));
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      setMinDuration((v) => Math.max(0, v - 1));
                    }
                  }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[var(--pb-bg-base)] border-[3px] border-[var(--pb-accent)] shadow-sm cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
                  style={{ left: `${minPct}%`, zIndex: draggingHandle === 'min' ? 30 : 20 }}
                />

                {/* Maximum Handle (20px Ringed Knob) */}
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Maximum duration in minutes"
                  aria-valuemin={minDuration + 1}
                  aria-valuemax={MAX_DURATION}
                  aria-valuenow={maxDuration}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('max');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      setMaxDuration((v) => Math.min(MAX_DURATION, v + 1));
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      setMaxDuration((v) => Math.max(minDuration + 1, v - 1));
                    }
                  }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[var(--pb-bg-base)] border-[3px] border-[var(--pb-accent)] shadow-sm cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
                  style={{ left: `${maxPct}%`, zIndex: draggingHandle === 'max' ? 30 : 21 }}
                />
              </div>

              {/* Seven Tick Labels: 0 to 30 */}
              <div className="flex items-center justify-between mt-3 -mx-1">
                {DURATION_TICKS.map((tick) => (
                  <button
                    key={tick}
                    type="button"
                    onClick={() => {
                      const distMin = Math.abs(tick - minDuration);
                      const distMax = Math.abs(tick - maxDuration);
                      if (distMin <= distMax) {
                        setMinDuration(Math.min(tick, maxDuration - 1));
                      } else {
                        setMaxDuration(Math.max(tick, minDuration + 1));
                      }
                    }}
                    className="text-[11px] text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] tabular-nums transition-colors cursor-pointer"
                  >
                    {tick}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Categories Directory List (shown on Category and general Videos pages) */}
          {(listingKind === 'category' || listingKind === 'videos') && (
            <div className="border-t border-[var(--pb-border)] pt-5 space-y-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)] px-2">
                Categories
              </h2>

              <div className="space-y-0.5">
                {categoryDirectory.map(({ tag, count }) => {
                  const isSelected = tag.toLowerCase() === activeTag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        onSelectCategoryPage ? onSelectCategoryPage(tag) : onSelectTag(tag)
                      }
                      className={`w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--pb-surface)] dark:bg-white/[0.08] text-[var(--pb-accent)] font-bold'
                          : 'text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]/50'
                      }`}
                    >
                      <span className="truncate">{tag}</span>
                      <span
                        className={`text-xs tabular-nums shrink-0 ${
                          isSelected ? 'text-[var(--pb-accent)]' : 'text-[var(--pb-text-muted)]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Tags Directory List */}
          <div className="border-t border-[var(--pb-border)] pt-5 space-y-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)] px-2">
              Tags
            </h2>

            <div className="space-y-0.5">
              {visibleSidebarTags.map(({ tag, count }) => {
                const isSelected =
                  listingKind === 'tag' && tag.toLowerCase() === activeTag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className={`w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--pb-surface)] dark:bg-white/[0.08] text-[var(--pb-accent)] font-bold'
                        : 'text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]/50'
                    }`}
                  >
                    <span className="truncate">{tag}</span>
                    <span
                      className={`text-xs tabular-nums shrink-0 ${
                        isSelected ? 'text-[var(--pb-accent)]' : 'text-[var(--pb-text-muted)]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {tagDirectory.length > INITIAL_VISIBLE_TAGS && (
              <button
                type="button"
                onClick={() => setShowAllTags((prev) => !prev)}
                className="px-2.5 pt-1 text-xs font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>{showAllTags ? 'Show less' : 'Show more'}</span>
                {showAllTags ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
