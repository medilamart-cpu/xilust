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

const ARTWORK_POOL: ArtworkVariant[] = [
  'anamorphic', 'prism', 'waveform', 'noir-grid', 'horizon',
  'monolith', 'orbit', 'terrace', 'studio', 'neon-drift',
];

function formatRelativeAge(dateStr?: string): string {
  if (!dateStr) return 'Recently';
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return dateStr;
  const days = Math.max(0, Math.floor((Date.now() - ts) / 86400000));
  if (days === 0) return 'Today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return '12:30';
  const m = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${m}:${String(rem).padStart(2, '0')}`;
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

const PAGE_SIZE = 10;

export default function App({
  onSectionChange,
}: {
  onSectionChange?: (section: 'lust' | 'jax' | 'fans') => void;
} = {}) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_FEATURED_VIDEOS);
  const [liveWatching, setLiveWatching] = useState<VideoItem[]>(WATCHING_NOW_VIDEOS);
  const [liveTotal, setLiveTotal] = useState<number>(INITIAL_FEATURED_VIDEOS.length);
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

  const [watchingVideo, setWatchingVideo] = useState<VideoItem | null>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash.startsWith('#video/')) {
      const id = decodeURIComponent(hash.slice('#video/'.length));
      return (
        INITIAL_FEATURED_VIDEOS.find((v) => v.id === id) ||
        WATCHING_NOW_VIDEOS.find((v) => v.id === id) ||
        null
      );
    }
    return null;
  });
  const [activeCreatorProfile, setActiveCreatorProfile] = useState<string | null>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash.startsWith('#creator/')) {
      return decodeURIComponent(hash.slice('#creator/'.length));
    }
    return null;
  });
  const [activeMemberProfile, setActiveMemberProfile] = useState<{
    name: string;
    preset?: SelectedCommentUser | null;
  } | null>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash.startsWith('#user/')) {
      const name = decodeURIComponent(hash.slice('#user/'.length));
      return name ? { name } : null;
    }
    return null;
  });
  const [activeListingPage, setActiveListingPage] = useState<{
    kind: 'tag' | 'category' | 'videos';
    value: string;
    initialSort?: TagSortOption;
  } | null>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash === '#videos' || hash.startsWith('#videos/')) {
      const sortSuffix = hash.slice('#videos/'.length) as TagSortOption;
      const validSort: TagSortOption =
        sortSuffix === 'viewed' || sortSuffix === '4k' || sortSuffix === 'rated'
          ? sortSuffix
          : 'recent';
      return { kind: 'videos', value: 'Videos', initialSort: validSort };
    }
    if (hash.startsWith('#tag/')) {
      const val = decodeURIComponent(hash.slice('#tag/'.length));
      return val ? { kind: 'tag', value: val } : null;
    }
    if (hash.startsWith('#category/')) {
      const val = decodeURIComponent(hash.slice('#category/'.length));
      return val ? { kind: 'category', value: val } : null;
    }
    return null;
  });
  const [activeCreatorsDirectory, setActiveCreatorsDirectory] = useState<CreatorQuickFilter | null>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash === '#creators' || hash.startsWith('#creators/')) {
      const suffix = hash.slice('#creators/'.length);
      if (suffix === 'verified' || suffix === 'collab') return suffix;
      return 'all';
    }
    return null;
  });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const creatorsSectionRef = useRef<HTMLElement>(null);
  const featuredSectionRef = useRef<HTMLElement>(null);

  const allVideos = useMemo(() => [...videos, ...liveWatching], [videos, liveWatching]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/catalog?section=fans&tab=trending&page=1&limit=10')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.items?.length) {
          setLiveWatching(data.items.map(mapCatalogToVideoItem));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        section: 'fans',
        tab: filterMode === 'trending' ? 'trending' : 'new',
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedCreator) params.set('actor', selectedCreator);
      fetch(`/api/catalog?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!cancelled && data && Array.isArray(data.items)) {
            setVideos(data.items.map(mapCatalogToVideoItem));
            setLiveTotal(Number(data.total ?? data.items.length));
          }
        })
        .catch(() => {});
    }, searchQuery.trim() ? 220 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [currentPage, searchQuery, selectedCreator, filterMode]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#video/')) {
        const id = decodeURIComponent(hash.slice('#video/'.length));
        const found = allVideos.find((v) => v.id === id) || null;
        setWatchingVideo(found);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveListingPage(null);
        setActiveCreatorsDirectory(null);
      } else if (hash.startsWith('#creator/')) {
        const name = decodeURIComponent(hash.slice('#creator/'.length));
        setWatchingVideo(null);
        setActiveMemberProfile(null);
        setActiveListingPage(null);
        setActiveCreatorsDirectory(null);
        setActiveCreatorProfile(name || null);
      } else if (hash === '#creators' || hash.startsWith('#creators/')) {
        const suffix = hash.slice('#creators/'.length);
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveListingPage(null);
        setActiveCreatorsDirectory(
          suffix === 'verified' || suffix === 'collab' ? suffix : 'all'
        );
      } else if (hash.startsWith('#user/')) {
        const name = decodeURIComponent(hash.slice('#user/'.length));
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveListingPage(null);
        setActiveCreatorsDirectory(null);
        setActiveMemberProfile(name ? { name } : null);
      } else if (hash === '#videos' || hash.startsWith('#videos/')) {
        const sortSuffix = hash.slice('#videos/'.length) as TagSortOption;
        const validSort: TagSortOption =
          sortSuffix === 'viewed' || sortSuffix === '4k' || sortSuffix === 'rated'
            ? sortSuffix
            : 'recent';
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveCreatorsDirectory(null);
        setActiveListingPage({ kind: 'videos', value: 'Videos', initialSort: validSort });
      } else if (hash.startsWith('#tag/')) {
        const tag = decodeURIComponent(hash.slice('#tag/'.length));
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveCreatorsDirectory(null);
        setActiveListingPage(tag ? { kind: 'tag', value: tag } : null);
      } else if (hash.startsWith('#category/')) {
        const cat = decodeURIComponent(hash.slice('#category/'.length));
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveCreatorsDirectory(null);
        setActiveListingPage(cat ? { kind: 'category', value: cat } : null);
      } else {
        setWatchingVideo(null);
        setActiveCreatorProfile(null);
        setActiveMemberProfile(null);
        setActiveListingPage(null);
        setActiveCreatorsDirectory(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [allVideos]);

  useEffect(() => {
    const root = document.documentElement;
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (theme === 'dark') {
      root.classList.add('dark');
      root.dataset.theme = 'dark';
      themeColorMeta?.setAttribute('content', '#161015');
    } else {
      root.classList.remove('dark');
      root.dataset.theme = 'light';
      themeColorMeta?.setAttribute('content', '#ffffff');
    }
  }, [theme]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = videos.filter((v) => {
      if (activeCategory !== 'All' && v.category !== activeCategory) return false;
      if (selectedCreator && v.creator !== selectedCreator) return false;
      if (filterMode === '4k' && !v.is4K) return false;
      if (filterMode === 'live' && v.category !== 'Live Sessions' && !v.isLive) return false;
      if (q) {
        const tagText = getTagsForVideo(v).join(' ');
        const hay = `${v.title} ${v.creator} ${v.category} ${v.description} ${tagText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filterMode === 'trending') {
      list = [...list].sort((a, b) => b.views - a.views);
    }

    return list;
  }, [videos, activeCategory, selectedCreator, filterMode, searchQuery]);

  const totalPages = Math.max(1, Math.min(50, Math.ceil(liveTotal / PAGE_SIZE)));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVideos = videos;

  const visibleWatching = useMemo(
    () => (showMoreWatching ? liveWatching : liveWatching.slice(0, 5)),
    [showMoreWatching, liveWatching]
  );

  const openVideoPage = (video: VideoItem) => {
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setWatchingVideo(video);
    const targetHash = `#video/${encodeURIComponent(video.id)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCreatorProfilePage = (creatorName: string) => {
    setWatchingVideo(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    setActiveCreatorProfile(creatorName);
    const targetHash = `#creator/${encodeURIComponent(creatorName)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCreatorsDirectoryPage = (preset: CreatorQuickFilter = 'all') => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(preset);
    const targetHash = preset === 'all' ? '#creators' : `#creators/${preset}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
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
    const targetHash = `#user/${encodeURIComponent(name)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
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
    const targetHash = `#tag/${encodeURIComponent(cleanTag)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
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
    const targetHash = `#category/${encodeURIComponent(cleanCategory)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVideosPage = (preset: TagSortOption = 'recent') => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveCreatorsDirectory(null);
    setFilterMode('all');
    setActiveCategory('All');
    setActiveListingPage({ kind: 'videos', value: 'Videos', initialSort: preset });
    const targetHash = preset === 'recent' ? '#videos' : `#videos/${preset}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeVideoPage = () => {
    setWatchingVideo(null);
    setActiveCreatorProfile(null);
    setActiveMemberProfile(null);
    setActiveListingPage(null);
    setActiveCreatorsDirectory(null);
    if (
      window.location.hash.startsWith('#video/') ||
      window.location.hash.startsWith('#creator/') ||
      window.location.hash === '#creators' ||
      window.location.hash.startsWith('#creators/') ||
      window.location.hash === '#videos' ||
      window.location.hash.startsWith('#videos/') ||
      window.location.hash.startsWith('#user/') ||
      window.location.hash.startsWith('#tag/') ||
      window.location.hash.startsWith('#category/')
    ) {
      window.history.pushState(null, '', '#top');
    }
  };

  const handleSelectCategory = (cat: VideoCategory) => {
    if (cat === 'All') {
      closeVideoPage();
      setActiveCategory('All');
      setFilterMode('all');
      setCurrentPage(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      openCategoryPage(cat);
    }
  };

  const handleSelectFilterMode = (mode: NavFilterMode) => {
    closeVideoPage();
    setFilterMode(mode);
    setCurrentPage(1);
    window.setTimeout(() => {
      featuredSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleSelectCreator = (creatorName: string) => {
    openCreatorProfilePage(creatorName);
  };

  const handleSearchTagAndGoHome = (tag: string) => {
    openTagPage(tag);
  };

  const handleResetHome = () => {
    closeVideoPage();
    setSearchQuery('');
    setActiveCategory('All');
    setFilterMode('all');
    setSelectedCreator(null);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWatchLive = () => {
    const liveVid = WATCHING_NOW_VIDEOS.find((v) => v.isLive) || WATCHING_NOW_VIDEOS[0];
    if (liveVid) openVideoPage(liveVid);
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

  const handleToggleFollow = (creator: string) => {
    setFollowedCreators((prev) => ({ ...prev, [creator]: !prev[creator] }));
  };

  const handleOpenVideoById = (videoId: string) => {
    const found = allVideos.find((v) => v.id === videoId) || videos[0];
    if (found) openVideoPage(found);
  };

  const handlePublishVideo = (newVideo: VideoItem) => {
    setVideos((prev) => [newVideo, ...prev]);
    setUploadedCount((c) => c + 1);
    setActiveCategory('All');
    setFilterMode('all');
    setSelectedCreator(null);
    setSearchQuery('');
    setCurrentPage(1);
    openVideoPage(newVideo);
  };

  const startIndex = liveTotal === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, liveTotal);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[var(--pb-bg-base)] text-[var(--pb-text-primary)]">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          closeVideoPage();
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
        onScrollToCreators={() => openCreatorsDirectoryPage('all')}
        onOpenVideosPage={openVideosPage}
        onOpenCreatorsDirectory={openCreatorsDirectoryPage}
        onOpenMyProfile={() => openMemberProfilePage('Studio Guest')}
        onSelectCreator={handleSelectCreator}
        onSearchTag={handleSearchTagAndGoHome}
        onSwitchSection={onSectionChange}
        uploadedCount={uploadedCount}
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
        <main className="flex-1 w-full">
          <VideoPage
            video={watchingVideo}
            allVideos={allVideos}
            likedIds={likedIds}
            savedIds={savedIds}
            followedCreators={followedCreators}
            onBackHome={() => {
              closeVideoPage();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectVideo={openVideoPage}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onToggleFollow={handleToggleFollow}
            onSelectCategoryAndGoHome={handleSelectCategory}
            onSelectCreatorAndGoHome={handleSelectCreator}
            onSelectMemberProfile={openMemberProfilePage}
            onSearchTagAndGoHome={handleSearchTagAndGoHome}
          />
        </main>
      ) : activeCreatorProfile ? (
        <main className="flex-1 w-full">
          <CreatorProfilePage
            creatorName={activeCreatorProfile}
            allVideos={allVideos}
            likedIds={likedIds}
            followedCreators={followedCreators}
            onBackHome={() => {
              closeVideoPage();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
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
            onBackHome={() => {
              closeVideoPage();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectVideo={openVideoPage}
            onSelectCreatorChannel={openCreatorProfilePage}
            onSelectMemberProfile={openMemberProfilePage}
            onToggleLike={handleToggleLike}
            onToggleFollow={handleToggleFollow}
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
            onSelectCreator={handleSelectCreator}
            onToggleLike={handleToggleLike}
          />
        </main>
      ) : activeCreatorsDirectory ? (
        <main className="flex-1 w-full">
          <CreatorsPage
            initialFilter={activeCreatorsDirectory}
            onBackHome={handleResetHome}
            onSelectCreator={handleSelectCreator}
          />
        </main>
      ) : (
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-[7px] sm:px-6 lg:px-8 py-2.5 sm:py-7 space-y-5 sm:space-y-10">
        {/* SECTION 1: FEATURED VIDEOS */}
        <section ref={featuredSectionRef} aria-labelledby="featured-videos-heading" className="space-y-2.5 sm:space-y-5">
          <div className="flex flex-col items-stretch sm:items-center gap-2 sm:gap-3">
            <h1
              id="featured-videos-heading"
              className="font-display text-[20px] leading-[32px] h-[32px] sm:h-auto sm:leading-normal sm:text-[26px] tracking-wide uppercase text-center text-[var(--pb-text-primary)]"
            >
              FEATURED VIDEOS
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

            {/* Active Filter Indicator */}
            {(selectedCreator || filterMode !== 'all' || searchQuery.trim() !== '') && (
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

          {/* 1-Col Mobile (tight 2px rhythm) / 5-Col Desktop Video Grid (Zero Ads) */}
          {paginatedVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-[14px] gap-y-[2px] sm:gap-y-[20px]">
              {paginatedVideos.map((video) => (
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

          {/* Pagination Row: Touch-Friendly Circular Buttons + Tabular Count */}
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

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => Math.max(1, Math.min(totalPages - 4, safePage - 2)) + i).map((page) => {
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
              Showing {startIndex}–{endIndex} of {liveTotal.toLocaleString()}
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

        {/* SECTION 5: NEWEST CREATORS (2-col Mobile / 6-col Desktop 1:1.26 Portrait Grid) */}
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
