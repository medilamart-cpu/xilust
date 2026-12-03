"use client";
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  ALL_CREATORS,
  CATEGORIES,
  CreatorItem,
  VideoCategory,
} from '../../data/pimp-catalog';
import { CreatorPortrait } from './ArtworkThumbnail';

export type CreatorQuickFilter = 'all' | 'verified' | 'collab';
export type CreatorSortMode = 'viewed' | 'videos' | 'subscribers' | 'az';

interface CreatorsPageProps {
  initialFilter?: CreatorQuickFilter;
  onBackHome: () => void;
  onSelectCreator: (creatorName: string) => void;
}

const PAGE_SIZE = 18;

const SORT_OPTIONS: { id: CreatorSortMode; label: string }[] = [
  { id: 'viewed', label: 'Most Viewed' },
  { id: 'videos', label: 'Most Videos' },
  { id: 'subscribers', label: 'Most Subscribers' },
  { id: 'az', label: 'A–Z' },
];

const CREATOR_CATEGORIES = CATEGORIES.filter(
  (c): c is Exclude<VideoCategory, 'All'> => c !== 'All'
);

export const CreatorsPage: React.FC<CreatorsPageProps> = ({
  initialFilter = 'all',
  onBackHome,
  onSelectCreator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(initialFilter === 'verified');
  const [collabOnly, setCollabOnly] = useState(initialFilter === 'collab');
  const [sortBy, setSortBy] = useState<CreatorSortMode>('viewed');
  const [selectedCategories, setSelectedCategories] = useState<
    Exclude<VideoCategory, 'All'>[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOpen, setSortOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const sortMenuRef = useRef<HTMLDivElement>(null);
  const catMenuRef = useRef<HTMLDivElement>(null);
  const mobileSortMenuRef = useRef<HTMLDivElement>(null);
  const mobileCatMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVerifiedOnly(initialFilter === 'verified');
    setCollabOnly(initialFilter === 'collab');
    setCurrentPage(1);
  }, [initialFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, verifiedOnly, collabOnly, sortBy, selectedCategories]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (sortMenuRef.current && !sortMenuRef.current.contains(target)) {
        setSortOpen(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(target)) {
        setCatOpen(false);
      }
      if (mobileSortMenuRef.current && !mobileSortMenuRef.current.contains(target)) {
        setMobileSortOpen(false);
      }
      if (mobileCatMenuRef.current && !mobileCatMenuRef.current.contains(target)) {
        setMobileCatOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSortOpen(false);
        setCatOpen(false);
        setMobileSortOpen(false);
        setMobileCatOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ALL_CREATORS.filter((creator) => {
      if (verifiedOnly && !creator.verified) return false;
      if (collabOnly && !creator.openToCollab) return false;
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(creator.category)
      ) {
        return false;
      }
      if (q) {
        const hay = `${creator.name} ${creator.handle} ${creator.specialty} ${creator.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'viewed') {
      sorted.sort((a, b) => b.totalViewsCount - a.totalViewsCount);
    } else if (sortBy === 'videos') {
      sorted.sort((a, b) => b.videoCount - a.videoCount);
    } else if (sortBy === 'subscribers') {
      sorted.sort((a, b) => b.subscribers - a.subscribers);
    } else if (sortBy === 'az') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [searchQuery, verifiedOnly, collabOnly, selectedCategories, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCreators.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCreators = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCreators.slice(start, start + PAGE_SIZE);
  }, [filteredCreators, safePage]);

  const toggleCategory = (cat: Exclude<VideoCategory, 'All'>) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setVerifiedOnly(false);
    setCollabOnly(false);
    setSelectedCategories([]);
    setSortBy('viewed');
    setCurrentPage(1);
  };

  const isAllActive = !verifiedOnly && !collabOnly;
  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Most Viewed';

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (safePage > 3) pages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-[7px] sm:px-6 lg:px-8 py-3 sm:py-7 space-y-5">
      {/* Top Bar: Back button + Centered H1 + Mobile Search Toggle */}
      <div className="relative flex items-center justify-center min-h-[36px]">
        <button
          type="button"
          onClick={onBackHome}
          className="absolute left-0 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </button>

        <h1 className="font-display text-[22px] sm:text-[30px] leading-tight tracking-wide uppercase text-center text-[var(--pb-text-primary)]">
          Creators
        </h1>

        <button
          type="button"
          onClick={() => setMobileSearchOpen((prev) => !prev)}
          aria-label="Toggle creator search"
          aria-expanded={mobileSearchOpen}
          className={`lg:hidden absolute right-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            mobileSearchOpen || searchQuery.trim()
              ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
              : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
          }`}
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* MOBILE COMPACT 3-ROW CENTERED FILTER BAR (< lg) */}
      <div className="lg:hidden space-y-2.5 pb-2 border-b border-[var(--pb-border)]">
        {/* Optional collapsible creator search */}
        {(mobileSearchOpen || searchQuery.trim() !== '') && (
          <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center" role="search">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creators..."
              aria-label="Search creators"
              className="w-full h-9 pl-3.5 pr-12 rounded-[30px] text-xs font-bold bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear creator search"
                className="absolute right-7 w-5 h-5 rounded-full flex items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <Search className="w-3.5 h-3.5 text-[var(--pb-text-muted)] absolute right-3 pointer-events-none" />
          </form>
        )}

        {/* Row 2: ALL CREATORS | VERIFIED | COLLAB */}
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => {
              setVerifiedOnly(false);
              setCollabOnly(false);
            }}
            aria-pressed={isAllActive}
            className={`text-[12px] font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap py-0.5 ${
              isAllActive
                ? 'text-[var(--pb-accent)]'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            All creators
          </button>

          <button
            type="button"
            onClick={() => setVerifiedOnly((prev) => !prev)}
            aria-pressed={verifiedOnly}
            className={`inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap py-0.5 ${
              verifiedOnly
                ? 'text-[var(--pb-accent)]'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <BadgeCheck
              className={`w-4 h-4 shrink-0 ${
                verifiedOnly ? 'text-[var(--pb-accent)]' : 'text-[var(--pb-text-muted)]'
              }`}
            />
            <span>Verified</span>
          </button>

          <button
            type="button"
            onClick={() => setCollabOnly((prev) => !prev)}
            aria-pressed={collabOnly}
            className={`inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap py-0.5 ${
              collabOnly
                ? 'text-[var(--pb-accent)]'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 shrink-0 ${
                collabOnly
                  ? 'text-[var(--pb-accent)] fill-[var(--pb-accent)]'
                  : 'text-[var(--pb-text-muted)] fill-[var(--pb-text-muted)]'
              }`}
            />
            <span>Collab</span>
          </button>
        </div>

        {/* Row 3: MOST VIEWED ▾ | ALL CATEGORIES ▾ */}
        <div className="flex items-center justify-center gap-6">
          <div className="relative" ref={mobileSortMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMobileSortOpen((prev) => !prev);
                setMobileCatOpen(false);
              }}
              aria-expanded={mobileSortOpen}
              className="inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wide text-[var(--pb-accent)] cursor-pointer whitespace-nowrap py-0.5"
            >
              <span>{activeSortLabel}</span>
              <span className="text-[10px] leading-none" aria-hidden="true">▼</span>
            </button>

            {mobileSortOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-44 py-1.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-40">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setMobileSortOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      sortBy === opt.id
                        ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                        : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={mobileCatMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMobileCatOpen((prev) => !prev);
                setMobileSortOpen(false);
              }}
              aria-expanded={mobileCatOpen}
              className="inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wide text-[var(--pb-accent)] cursor-pointer whitespace-nowrap py-0.5"
            >
              <span>
                {selectedCategories.length > 0
                  ? `Categories (${selectedCategories.length})`
                  : 'All categories'}
              </span>
              <span className="text-[10px] leading-none" aria-hidden="true">▼</span>
            </button>

            {mobileCatOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-56 p-2.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-40 space-y-1">
                <div className="flex items-center justify-between px-1.5 pb-1.5 border-b border-[var(--pb-border)]">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)]">
                    Disciplines
                  </span>
                  {selectedCategories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategories([])}
                      className="text-[11px] font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {CREATOR_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className="w-full text-left px-2 py-1.5 rounded-md text-xs font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{cat}</span>
                      <span
                        className={`w-4 h-4 rounded-[4px] flex items-center justify-center border ${
                          checked
                            ? 'bg-[var(--pb-accent)] border-[var(--pb-accent)] text-white'
                            : 'border-[var(--pb-border-strong)] bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DESKTOP FILTER BAR WITH 1PX BOTTOM RULE (lg+) */}
      <div className="hidden lg:flex border-b border-[var(--pb-border)] pb-3.5 lg:flex-row lg:items-center lg:justify-between gap-2.5">
        {/* Left filter cluster */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 190px Creator Search Pill */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="relative w-full sm:w-[190px] flex items-center"
            role="search"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creators..."
              aria-label="Search creators"
              className="w-full h-9 pl-3.5 pr-12 rounded-[30px] text-xs font-bold bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear creator search"
                className="absolute right-7 w-5 h-5 rounded-full flex items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Filter creators"
              className="absolute right-2.5 text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* "All creators" active pill */}
          <button
            type="button"
            onClick={() => {
              setVerifiedOnly(false);
              setCollabOnly(false);
            }}
            aria-pressed={isAllActive}
            className={`h-9 px-3.5 rounded-[40px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              isAllActive
                ? 'bg-[var(--pb-accent)] text-white'
                : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            All creators
          </button>

          {/* "Verified" pill with accent checkbox */}
          <button
            type="button"
            onClick={() => setVerifiedOnly((prev) => !prev)}
            aria-pressed={verifiedOnly}
            className={`h-9 px-3.5 rounded-[40px] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap border ${
              verifiedOnly
                ? 'bg-[var(--pb-accent-tint)] border-[var(--pb-accent)] text-[var(--pb-text-primary)]'
                : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] border-transparent text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-[4px] flex items-center justify-center border transition-colors ${
                verifiedOnly
                  ? 'bg-[var(--pb-accent)] border-[var(--pb-accent)] text-white'
                  : 'border-[var(--pb-accent)] bg-transparent text-transparent'
              }`}
              aria-hidden="true"
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
            <span>Verified</span>
          </button>

          {/* "Collab" pill with accent star */}
          <button
            type="button"
            onClick={() => setCollabOnly((prev) => !prev)}
            aria-pressed={collabOnly}
            className={`h-9 px-3.5 rounded-[40px] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap border ${
              collabOnly
                ? 'bg-[var(--pb-accent-tint)] border-[var(--pb-accent)] text-[var(--pb-text-primary)]'
                : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] border-transparent text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 text-[var(--pb-accent)] ${
                collabOnly ? 'fill-[var(--pb-accent)]' : ''
              }`}
            />
            <span>Collab</span>
          </button>
        </div>

        {/* Right sort + categories cluster */}
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {/* Accent-bordered Sort Dropdown Pill */}
          <div className="relative" ref={sortMenuRef}>
            <button
              type="button"
              onClick={() => {
                setSortOpen((prev) => !prev);
                setCatOpen(false);
              }}
              aria-expanded={sortOpen}
              className="h-9 px-3.5 rounded-[40px] border border-[var(--pb-accent)] bg-[var(--pb-bg-elevated)] hover:bg-[var(--pb-surface)] text-xs font-bold text-[var(--pb-text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{activeSortLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[var(--pb-accent)] transition-transform ${
                  sortOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {sortOpen && (
              <div className="absolute left-0 lg:left-auto lg:right-0 top-full mt-2 w-44 py-1.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-40">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      sortBy === opt.id
                        ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                        : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* All categories pill with count badge */}
          <div className="relative" ref={catMenuRef}>
            <button
              type="button"
              onClick={() => {
                setCatOpen((prev) => !prev);
                setSortOpen(false);
              }}
              aria-expanded={catOpen}
              className={`h-9 px-3.5 rounded-[40px] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap border ${
                selectedCategories.length > 0
                  ? 'bg-[var(--pb-accent-tint)] border-[var(--pb-accent)] text-[var(--pb-text-primary)]'
                  : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] border-[var(--pb-border)] text-[var(--pb-text-primary)]'
              }`}
            >
              <span>All categories</span>
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums inline-flex items-center justify-center ${
                  selectedCategories.length > 0
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'bg-[var(--pb-bg-elevated)] text-[var(--pb-text-muted)]'
                }`}
              >
                {selectedCategories.length}
              </span>
            </button>

            {catOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 p-2.5 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-40 space-y-1">
                <div className="flex items-center justify-between px-1.5 pb-1.5 border-b border-[var(--pb-border)]">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)]">
                    Disciplines
                  </span>
                  {selectedCategories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategories([])}
                      className="text-[11px] font-bold text-[var(--pb-accent)] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {CREATOR_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className="w-full text-left px-2 py-1.5 rounded-md text-xs font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{cat}</span>
                      <span
                        className={`w-4 h-4 rounded-[4px] flex items-center justify-center border ${
                          checked
                            ? 'bg-[var(--pb-accent)] border-[var(--pb-accent)] text-white'
                            : 'border-[var(--pb-border-strong)] bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6-Column Portrait Directory Grid (1:1.2647 ratio, uniform rank #1..#N, zero ads) */}
      {paginatedCreators.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-3 gap-y-5">
          {paginatedCreators.map((creator: CreatorItem, idx) => {
            const rank = (safePage - 1) * PAGE_SIZE + idx + 1;
            return (
              <article key={creator.id} className="group flex flex-col min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectCreator(creator.name)}
                  aria-label={`View ${creator.name} creator profile`}
                  className="relative aspect-[100/126] w-full rounded-[8px] overflow-hidden bg-[var(--pb-surface)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)]"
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
                  {creator.verified && (
                    <span
                      className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-[var(--pb-accent)] text-white flex items-center justify-center shadow-md pointer-events-none"
                      title="Verified Creator"
                      aria-label="Verified Creator"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </button>

                {/* Bold 13px line with accent rank prefix (#1) inside title line + truncated name */}
                <button
                  type="button"
                  onClick={() => onSelectCreator(creator.name)}
                  className="pt-2 flex items-baseline text-left min-w-0 cursor-pointer group/title"
                >
                  <span className="text-[13px] font-bold tabular-nums text-[var(--pb-accent)] mr-1.5 shrink-0">
                    #{rank}
                  </span>
                  <span className="text-[13px] font-bold text-[var(--pb-text-primary)] group-hover/title:text-[var(--pb-accent)] transition-colors truncate">
                    {creator.name}
                  </span>
                </button>

                {/* 11px metadata row flush left/right */}
                <div className="mt-0.5 flex items-center justify-between text-[11px] text-[var(--pb-text-muted)] tabular-nums">
                  <span>{creator.videoCount} videos</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{creator.totalViews}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="py-14 px-6 rounded-[24px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] text-center space-y-3">
          <p className="font-display text-2xl text-[var(--pb-text-primary)]">
            No matching creators found
          </p>
          <p className="text-sm text-[var(--pb-text-muted)]">
            Try clearing your search query or adjusting the Verified, Collab, or category filters.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="h-10 px-5 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Reset Creator Filters
          </button>
        </div>
      )}

      {/* Pager (36px circles) + Right-Aligned Tabular Total Count */}
      <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="hidden sm:block w-36" aria-hidden="true" />

        <nav
          className="flex flex-wrap items-center justify-center gap-2"
          aria-label="Creators directory pagination"
        >
          {safePage > 1 && (
            <button
              type="button"
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Previous creators page"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {pageNumbers.map((page, idx) =>
            page === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="w-9 h-9 inline-flex items-center justify-center text-xs font-bold text-[var(--pb-text-muted)]"
              >
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={page === safePage ? 'page' : undefined}
                className={`w-9 h-9 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                  page === safePage
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Next creators page"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>

        <p className="text-xs font-bold text-[var(--pb-text-muted)] tabular-nums sm:w-36 sm:text-right">
          {filteredCreators.length.toLocaleString()} {filteredCreators.length === 1 ? 'creator' : 'creators'}
        </p>
      </div>

      {/* Muted Directory Description Paragraph (Three Lines Max) */}
      <p className="pt-2 text-xs leading-relaxed text-[var(--pb-text-muted)] max-w-4xl line-clamp-3">
        Browse PlumReel’s complete roster of independent cinematographers, motion designers, 3D shader artists, documentary storytellers, and live hardware performers. Filter by verified studio channels, creators open to collaborative reels, or specific craft disciplines, and open any profile to explore full 4K archives without ads.
      </p>
    </div>
  );
};
