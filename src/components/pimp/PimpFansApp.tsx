"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  CATEGORIES,
  INITIAL_FEATURED_VIDEOS,
  WATCHING_NOW_VIDEOS,
  HOT_COMMENTS,
  NEWEST_CREATORS,
  VideoCategory,
  VideoItem,
  ArtworkVariant,
  getTagsForVideo,
} from '../../data/pimp-catalog';
import { Header, NavFilterMode } from './Header';
import { VideoCard } from './VideoCard';
import { HotCommentCard } from './HotCommentCard';
import { CreatorCard } from './CreatorCard';
import { Footer } from './Footer';
import { VideoPage } from './VideoPage';
import { CreatorProfilePage } from './CreatorProfilePage';
import { UserProfilePage } from './UserProfilePage';
import { SelectedCommentUser } from './UserProfilePopup';
import { UploadModal } from './UploadModal';
import { MobileBottomNav } from './MobileBottomNav';
import { TagPage, TagSortOption } from './TagPage';
import { CreatorsPage, CreatorQuickFilter } from './CreatorsPage';

const PAGE_SIZE = 10;
const ARTWORK_POOL: ArtworkVariant[] = [
  'anamorphic',
  'prism',
  'waveform',
  'noir-grid',
  'horizon',
  'monolith',
  'orbit',
  'terrace',
  'studio',
  'neon-drift',
];

function formatRelativeAge(dateStr?: string): string {
  if (!dateStr) return 'Recently';
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return dateStr;
  const days = Math.max(0, Math.floor((Date.now() - ts) / 86400000));
  if (days === 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '12:30';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function mapCatalogToVideoItem(it: any, idx: number): VideoItem {
  const title: string = it.name || it.title || it.slug || 'Untitled';
  const actor = Array.isArray(it.actors) && it.actors.length > 0 ? it.actors[0] : 'PimpBunny';
  const handle = `@${actor.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'creator'}`;
  const views = Number(it.popularity || it.views || 0);
  const likes = Math.max(1, Math.round(views * 0.05));
  const cats = Array.isArray(it.categories) ? it.categories : [];
  const tags = Array.isArray(it.tags) ? it.tags : [];
  const is4K =
    cats.some((c: string) => /4k|2160/i.test(c)) ||
    tags.some((t: string) => /4k|2160/i.test(t)) ||
    /4k/i.test(title);

  return {
    id: String(it.id ?? it.slug ?? idx),
    slug: it.slug,
    posterUrl: it.posterUrl || it.thumbnail_url || it.cover_url || undefined,
    title,
    creator: actor,
    creatorHandle: handle,
    duration: formatDuration(it.durationSeconds),
    is4K,
    views,
    likes,
    age: formatRelativeAge(it.uploadedAt || it.published_at),
    category: (cats[0] as Exclude<VideoCategory, 'All'>) || 'Short Films',
    tags: tags.slice(0, 6),
    artwork: ARTWORK_POOL[idx % ARTWORK_POOL.length],
    palette: ['#241221', '#f261b8', '#ff96d5'],
    description: `${title} — ${cats.join(', ')}`.trim(),
  };
}

export function PimpFansApp({
  onSectionChange,
}: {
  onSectionChange?: (section: 'lust' | 'jax' | 'fans') => void;
}) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_FEATURED_VIDEOS);
  const [watchingVideos, setWatchingVideos] = useState<VideoItem[]>(WATCHING_NOW_VIDEOS);
  const [totalServerItems, setTotalServerItems] = useState<number>(INITIAL_FEATURED_VIDEOS.length);
  const [loadingFeed, setLoadingFeed] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<VideoCategory>('All');
  const [filterMode, setFilterMode] = useState<NavFilterMode>('all');
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [showMoreWatching, setShowMoreWatching] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [likedCommentIds, setLikedCommentIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [followedCreators, setFollowedCreators] = useState<Record<string, boolean>>({});

  const [watchingVideo, setWatchingVideo] = useState<VideoItem | null>(null);
  const [activeCreatorProfile, setActiveCreatorProfile] = useState<string | null>(null);
  const [activeMemberProfile, setActiveMemberProfile] = useState<{
    name: string;
    preset?: SelectedCommentUser | null;
  } | null>(null);
  const [activeListingPage, setActiveListingPage] = useState<{
    kind: 'tag' | 'category' | 'videos';
    value: string;
    initialSort?: TagSortOption;
  } | null>(null);
  const [activeCreatorsDirectory, setActiveCreatorsDirectory] = useState<CreatorQuickFilter | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const creatorsSectionRef = useRef<HTMLElement>(null);
  const featuredSectionRef = useRef<HTMLElement>(null);

  // Load live "Watching Now" (trending) once
  useEffect(() => {
    let cancelled = false;
    fetch('/api/catalog?section=fans&tab=trending&page=1&limit=10')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.items?.length) {
          setWatchingVideos(data.items.map(mapCatalogToVideoItem));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Load live main feed whenever page, search, creator, or filterMode changes
  useEffect(() => {
    let cancelled = false;
    setLoadingFeed(true);
    const params = new URLSearchParams({
      section: 'fans',
      tab: filterMode === 'trending' ? 'trending' : 'new',
      page: String(currentPage),
      limit: String(PAGE_SIZE),
    });
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCreator) params.set('actor', selectedCreator);

    fetch(`/api/catalog?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.items) {
          setVideos(data.items.map(mapCatalogToVideoItem));
          setTotalServerItems(Number(data.total || data.items.length || 0));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingFeed(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, searchQuery, selectedCreator, filterMode]);

  const allVideos = useMemo(() => [...videos, ...watchingVideos], [videos, watchingVideos]);
  const totalPages = Math.max(1, Math.ceil(totalServerItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const visibleWatching = useMemo(
    () => (showMoreWatching ? watchingVideos : watchingVideos.slice(0, 5)),
    [showMoreWatching, watchingVideos]
  );

  const openVideoPage = (video: VideoItem) => {
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setWatchingVideo(video);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCreatorProfilePage = (creatorName: string) => {
    setWatchingVideo(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setActiveCreatorProfile(creatorName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCreatorsDirectoryPage = (preset: CreatorQuickFilter = 'all') => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(preset);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMemberProfilePage = (user: SelectedCommentUser | string) => {
    const name = typeof user === 'string' ? user : user.author;
    const preset = typeof user === 'string' ? null : user;
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setActiveMemberProfile({ name, preset });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTagPage = (tag: string) => {
    const cleanTag = tag.trim();
    if (!cleanTag) return;
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveCreatorsDirectory(null);
    setFilterMode('all');
    setActiveCategory('All');
    setActiveListingPage({ kind: 'tag', value: cleanTag });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCategoryPage = (category: string) => {
    const cleanCategory = category.trim();
    if (!cleanCategory || cleanCategory === 'All') {
      handleResetHome();
      return;
    }
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveCreatorsDirectory(null);
    setFilterMode('all');
    if (CATEGORIES.includes(cleanCategory as VideoCategory)) {
      setActiveCategory(cleanCategory as VideoCategory);
    }
    setActiveListingPage({ kind: 'category', value: cleanCategory });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVideosListingPage = (preset: TagSortOption = 'recent') => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveCreatorsDirectory(null);
    setActiveListingPage({ kind: 'videos', value: 'Videos', initialSort: preset });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleCommentLike = (id: string) => {
    setLikedCommentIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleFollow = (creatorName: string) => {
    setFollowedCreators((prev) => ({ ...prev, [creatorName]: !prev[creatorName] }));
  };

  const handleSelectCategory = (cat: VideoCategory) => {
    if (cat === 'All') {
      handleResetHome();
      return;
    }
    openCategoryPage(cat);
  };

  const handleSelectCreator = (creatorName: string) => {
    openCreatorProfilePage(creatorName);
  };

  const handleSelectFilterMode = (mode: NavFilterMode) => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setFilterMode(mode);
    setCurrentPage(1);
    featuredSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleWatchLive = () => {
    const liveItem = watchingVideos[0] || videos[0];
    if (liveItem) openVideoPage(liveItem);
  };

  const handleResetHome = () => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setSearchQuery('');
    setActiveCategory('All');
    setFilterMode('all');
    setSelectedCreator(null);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVideoById = (videoId: string) => {
    const match = allVideos.find((v) => v.id === videoId);
    if (match) {
      openVideoPage(match);
    } else if (videos[0]) {
      openVideoPage(videos[0]);
    }
  };

  const handlePublishVideo = (newVideo: VideoItem) => {
    setVideos((prev) => [newVideo, ...prev]);
    setUploadedCount((c) => c + 1);
    setCurrentPage(1);
  };

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (filterMode === '4k') parts.push('4K ULTRA HD');
    if (filterMode === 'trending') parts.push('TRENDING');
    if (filterMode === 'live') parts.push('LIVE');
    if (activeCategory !== 'All') parts.push(activeCategory.toUpperCase());
    if (selectedCreator) parts.push(selectedCreator.toUpperCase());
    if (searchQuery.trim()) parts.push(`“${searchQuery.trim().toUpperCase()}”`);
    return parts;
  }, [filterMode, activeCategory, selectedCreator, searchQuery]);

  const startIndex = totalServerItems === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, totalServerItems);

  const pageWindow = useMemo(() => {
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + 4);
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  return (
    <div
      className={`pimp-shell ${theme === 'dark' ? 'dark' : ''} min-h-screen flex flex-col bg-[var(--pb-bg-base)] text-[var(--pb-text-primary)] transition-colors duration-200 pb-20 md:pb-0`}
    >
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setWatchingVideo(null);
          setActiveCreatorProfile(null);
          setActiveMemberProfile(null);
          setActiveListingPage(null);
          setActiveCreatorsDirectory(null);
          setSearchQuery(q);
          setCurrentPage(1);
        }}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        filterMode={filterMode}
        onSelectFilterMode={handleSelectFilterMode}
        onOpenUpload={() => setUploadOpen(true)}
        onWatchLive={handleWatchLive}
        onResetHome={handleResetHome}
        onScrollToCreators={() => {
          setWatchingVideo(null);
          setActiveCreatorProfile(null);
          setActiveMemberProfile(null);
          setActiveListingPage(null);
          setActiveCreatorsDirectory(null);
          window.setTimeout(() => {
            creatorsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }}
        onOpenVideosPage={openVideosListingPage}
        onOpenCreatorsDirectory={openCreatorsDirectoryPage}
        onOpenMyProfile={() => openMemberProfilePage('You')}
        onSelectCreator={openCreatorProfilePage}
        onSearchTag={openTagPage}
        uploadedCount={uploadedCount}
        onSectionChange={onSectionChange}
        activeRoute={
          watchingVideo
            ? 'video'
            : activeCreatorProfile
              ? 'creator'
              : activeCreatorsDirectory
                ? 'creators'
                : activeMemberProfile
                  ? 'user'
                  : activeListingPage
                    ? activeListingPage.kind
                    : 'home'
        }
      />

      {watchingVideo ? (
        <main className="flex-1">
          <VideoPage
            video={watchingVideo}
            allVideos={allVideos}
            likedIds={likedIds}
            savedIds={savedIds}
            followedCreators={followedCreators}
            onBackHome={handleResetHome}
            onSelectVideo={openVideoPage}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onToggleFollow={handleToggleFollow}
            onSelectCategoryAndGoHome={handleSelectCategory}
            onSelectCreatorAndGoHome={openCreatorProfilePage}
            onSelectMemberProfile={openMemberProfilePage}
            onSearchTagAndGoHome={openTagPage}
          />
        </main>
      ) : activeCreatorProfile ? (
        <main className="flex-1 w-full">
          <CreatorProfilePage
            creatorName={activeCreatorProfile}
            allVideos={allVideos}
            likedIds={likedIds}
            followedCreators={followedCreators}
            onBackHome={handleResetHome}
            onSelectVideo={openVideoPage}
            onToggleLike={handleToggleLike}
            onToggleFollow={handleToggleFollow}
          />
        </main>
      ) : activeMemberProfile ? (
        <main className="flex-1 w-full">
          <UserProfilePage
            memberName={activeMemberProfile.name}
            memberPreset={activeMemberProfile.preset}
            allVideos={allVideos}
            likedIds={likedIds}
            savedIds={savedIds}
            followedCreators={followedCreators}
            onBackHome={handleResetHome}
            onSelectVideo={openVideoPage}
            onSelectCreatorChannel={openCreatorProfilePage}
            onSelectMemberProfile={openMemberProfilePage}
            onToggleLike={handleToggleLike}
            onToggleFollow={handleToggleFollow}
          />
        </main>
      ) : activeCreatorsDirectory ? (
        <main className="flex-1 w-full">
          <CreatorsPage
            initialFilter={activeCreatorsDirectory}
            onBackHome={handleResetHome}
            onSelectCreator={openCreatorProfilePage}
          />
        </main>
      ) : activeListingPage ? (
        <main className="flex-1 w-full">
          <TagPage
            activeTag={activeListingPage.value}
            listingKind={activeListingPage.kind}
            initialSort={activeListingPage.initialSort}
            allVideos={allVideos}
            likedIds={likedIds}
            onBackHome={handleResetHome}
            onSelectTag={openTagPage}
            onSelectCategoryPage={openCategoryPage}
            onSelectVideo={openVideoPage}
            onSelectCreator={openCreatorProfilePage}
            onToggleLike={handleToggleLike}
          />
        </main>
      ) : (
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-[7px] sm:px-6 lg:px-8 py-2.5 sm:py-7 space-y-5 sm:space-y-10">
          {/* SECTION 1: FEATURED VIDEOS */}
          <section ref={featuredSectionRef} aria-labelledby="featured-heading" className="space-y-2.5 sm:space-y-5">
            <div className="flex flex-col items-stretch sm:items-center gap-2 sm:gap-3">
              <h1
                id="featured-heading"
                className="font-display text-[20px] leading-[32px] h-[32px] sm:h-auto sm:leading-normal sm:text-[26px] tracking-wide uppercase text-center text-[var(--pb-text-primary)]"
              >
                {activeFilterSummary.length > 0 ? activeFilterSummary.join(' · ') : 'FEATURED VIDEOS'}
              </h1>

              {/* Interactive Category & Filter Controls (Horizontal swipe on mobile, centered wrap on sm+) */}
              <div className="flex sm:flex-wrap items-center sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar -mx-[7px] px-[7px] sm:mx-0 sm:px-0 py-0.5">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`h-8 px-3 sm:px-3.5 rounded-[40px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[var(--pb-accent)] text-white'
                          : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {activeFilterSummary.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--pb-text-muted)]">
                  <span>Filtered by:</span>
                  {selectedCreator && (
                    <button
                      type="button"
                      onClick={() => setSelectedCreator(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[40px] bg-[var(--pb-accent-tint)] text-[var(--pb-accent)] font-bold cursor-pointer"
                    >
                      <span>Creator: {selectedCreator}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {filterMode !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setFilterMode('all')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[40px] bg-[var(--pb-accent-tint)] text-[var(--pb-accent)] font-bold cursor-pointer"
                    >
                      <span>Mode: {filterMode.toUpperCase()}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {searchQuery.trim() !== '' && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[40px] bg-[var(--pb-accent-tint)] text-[var(--pb-accent)] font-bold cursor-pointer"
                    >
                      <span>“{searchQuery.trim()}”</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {loadingFeed && videos.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-[14px] gap-y-4">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="aspect-[1.82/1] sm:aspect-video w-full rounded-[6px] sm:rounded-[8px] bg-[var(--pb-surface)] animate-pulse"
                  />
                ))}
              </div>
            ) : videos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-[14px] gap-y-[2px] sm:gap-y-[20px]">
                {videos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    isLiked={!!likedIds[video.id]}
                    onToggleLike={handleToggleLike}
                    onSelectVideo={openVideoPage}
                    onSelectCreator={handleSelectCreator}
                  />
                ))}
              </div>
            ) : (
              <div className="py-14 px-6 rounded-[24px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] text-center space-y-3">
                <p className="font-display text-2xl text-[var(--pb-text-primary)]">
                  No matching reels found
                </p>
                <p className="text-sm text-[var(--pb-text-muted)]">
                  Try clearing your search query or switching back to all categories.
                </p>
                <button
                  type="button"
                  onClick={handleResetHome}
                  className="h-11 sm:h-10 px-5 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {/* Pagination Row */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="hidden sm:block w-36" aria-hidden="true" />

              <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {pageWindow.map((page) => {
                  const isCurrent = page === safePage;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`w-11 h-11 sm:w-10 sm:h-10 rounded-full text-sm font-bold tabular-nums transition-colors cursor-pointer ${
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
                  className="w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </nav>

              <p className="text-xs text-[var(--pb-text-muted)] tabular-nums sm:w-36 sm:text-right">
                Showing {startIndex}–{endIndex} of {totalServerItems.toLocaleString()}
              </p>
            </div>
          </section>

          {/* SECTION 2: VIDEOS BEING WATCHED */}
          <section aria-labelledby="watching-now-heading" className="space-y-2.5 sm:space-y-5">
            <h2
              id="watching-now-heading"
              className="font-display text-[20px] leading-[32px] h-[32px] sm:h-auto sm:leading-normal sm:text-[26px] tracking-wide uppercase text-center text-[var(--pb-text-primary)]"
            >
              VIDEOS BEING WATCHED
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-[14px] gap-y-[2px] sm:gap-y-[20px]">
              {visibleWatching.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isLiked={!!likedIds[video.id]}
                  onToggleLike={handleToggleLike}
                  onSelectVideo={openVideoPage}
                  onSelectCreator={handleSelectCreator}
                />
              ))}
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => setShowMoreWatching((prev) => !prev)}
                className="h-11 sm:h-10 px-7 rounded-[40px] border border-[var(--pb-border-strong)] hover:border-[var(--pb-accent)] text-sm font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
              >
                {showMoreWatching ? 'Show less' : 'View more'}
              </button>
            </div>
          </section>

          {/* SECTION 4: HOTTEST COMMENTS */}
          <section aria-labelledby="hottest-comments-heading" className="space-y-4 sm:space-y-5">
            <div className="text-center space-y-1">
              <h2
                id="hottest-comments-heading"
                className="font-display text-2xl sm:text-[26px] tracking-wide uppercase text-[var(--pb-text-primary)]"
              >
                HOTTEST COMMENTS
              </h2>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--pb-text-muted)]">
                Trending now
              </p>
            </div>

            <div className="flex sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory gap-3.5 sm:gap-x-[14px] sm:gap-y-[20px] -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar [&>*]:w-[78vw] [&>*]:max-w-[300px] sm:[&>*]:w-auto sm:[&>*]:max-w-none [&>*]:shrink-0 [&>*]:snap-start">
              {HOT_COMMENTS.map((item) => (
                <HotCommentCard
                  key={item.id}
                  item={item}
                  isLiked={!!likedCommentIds[item.id]}
                  onToggleLike={handleToggleCommentLike}
                  onOpenVideo={handleOpenVideoById}
                />
              ))}
            </div>
          </section>

          {/* SECTION 5: NEWEST CREATORS */}
          <section
            ref={creatorsSectionRef}
            aria-labelledby="newest-creators-heading"
            className="space-y-4 sm:space-y-5"
          >
            <h2
              id="newest-creators-heading"
              className="font-display text-2xl sm:text-[26px] tracking-wide uppercase text-center text-[var(--pb-text-primary)]"
            >
              Newest creators
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-3 sm:gap-x-[14px] gap-y-4 sm:gap-y-[20px]">
              {NEWEST_CREATORS.map((creator) => (
                <CreatorCard
                  key={creator.id}
                  creator={creator}
                  isSelected={selectedCreator === creator.name}
                  onSelectCreator={handleSelectCreator}
                />
              ))}
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => openCreatorsDirectoryPage('all')}
                className="h-11 sm:h-10 px-7 rounded-[40px] border border-[var(--pb-border-strong)] hover:border-[var(--pb-accent)] text-sm font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
              >
                View all creators
              </button>
            </div>
          </section>
        </main>
      )}

      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenUpload={() => setUploadOpen(true)}
        onWatchLive={handleWatchLive}
        onResetHome={handleResetHome}
        onOpenCreators={openCreatorsDirectoryPage}
      />

      <MobileBottomNav
        activeRoute={
          watchingVideo
            ? 'video'
            : activeCreatorProfile
              ? 'creator'
              : activeCreatorsDirectory
                ? 'creators'
                : activeMemberProfile
                  ? 'user'
                  : activeListingPage
                    ? activeListingPage.kind
                    : 'home'
        }
        isLiveActive={Boolean(watchingVideo?.isLive)}
        onHome={handleResetHome}
        onWatchLive={handleWatchLive}
        onCreators={() => openCreatorsDirectoryPage('all')}
        onUpload={() => setUploadOpen(true)}
      />

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onPublish={handlePublishVideo}
      />
    </div>
  );
}
