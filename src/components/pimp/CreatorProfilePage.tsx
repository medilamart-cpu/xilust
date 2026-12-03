"use client";
import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Film,
  Headphones,
  Mail,
  Share2,
  X,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import {
  CATEGORIES,
  VideoCategory,
  VideoItem,
  CreatorProfileData,
  formatCompactNumber,
  getCreatorProfile,
  getVideosForCreator,
  getTagsForVideo,
} from '../../data/pimp-catalog';
import { CreatorPortrait } from './ArtworkThumbnail';
import { VideoCard } from './VideoCard';

interface CreatorProfilePageProps {
  creatorName: string;
  allVideos: VideoItem[];
  likedIds: Record<string, boolean>;
  followedCreators: Record<string, boolean>;
  onBackHome: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onToggleLike: (id: string) => void;
  onToggleFollow: (creatorName: string) => void;
}

type SortMode = 'recent' | 'viewed' | 'rated';
type DurationFilter = 'any' | 'short' | 'medium' | 'long';

const PAGE_SIZE = 8;
const MESSAGE_EMOJIS = ['🎬', '🔥', '👏', '✨', '🎧', '💜', '🎥', '⚡', '🙌', '🎞️', '🌙', '💫', '📸', '🎶'];
const COUNTRIES = ['Japan', 'United States', 'United Kingdom', 'Germany', 'Sweden', 'France', 'Chile', 'Canada'];

function durationToMinutes(duration: string): number {
  if (duration === 'LIVE') return 60;
  const [m, s] = duration.split(':').map(Number);
  if (Number.isNaN(m)) return 10;
  return m + (Number.isNaN(s) ? 0 : s / 60);
}

export const CreatorProfilePage: React.FC<CreatorProfilePageProps> = ({
  creatorName,
  allVideos,
  likedIds,
  followedCreators,
  onBackHome,
  onSelectVideo,
  onToggleLike,
  onToggleFollow,
}) => {
  const baseProfile = useMemo(
    () => getCreatorProfile(creatorName, allVideos),
    [creatorName, allVideos]
  );

  const [profileOverrides, setProfileOverrides] = useState<Partial<CreatorProfileData>>({});
  const profile: CreatorProfileData = useMemo(
    () => ({ ...baseProfile, ...profileOverrides }),
    [baseProfile, profileOverrides]
  );

  const creatorVideos = useMemo(
    () => getVideosForCreator(creatorName, allVideos),
    [creatorName, allVideos]
  );

  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('any');
  const [durationMenuOpen, setDurationMenuOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [bioExpanded, setBioExpanded] = useState(false);
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Send-Message Modal state
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageText, setMessageText] = useState('');

  // Edit-Info / Claim Profile Modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(baseProfile.name);
  const [editCity, setEditCity] = useState(baseProfile.city);
  const [editState, setEditState] = useState(baseProfile.state);
  const [editCountry, setEditCountry] = useState(baseProfile.country);
  const [editDiscipline, setEditDiscipline] = useState<Exclude<VideoCategory, 'All'>>(
    baseProfile.discipline
  );

  useEffect(() => {
    setProfileOverrides({});
    setSortMode('recent');
    setDurationFilter('any');
    setSelectedTag(null);
    setCurrentPage(1);
    setBioExpanded(false);
    setTagsExpanded(false);
    setEditName(baseProfile.name);
    setEditCity(baseProfile.city);
    setEditState(baseProfile.state);
    setEditCountry(baseProfile.country);
    setEditDiscipline(baseProfile.discipline);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [creatorName, baseProfile]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const filteredVideos = useMemo(() => {
    let list = creatorVideos.filter((v) => {
      const mins = durationToMinutes(v.duration);
      if (durationFilter === 'short' && mins >= 6) return false;
      if (durationFilter === 'medium' && (mins < 6 || mins > 15)) return false;
      if (durationFilter === 'long' && mins <= 15) return false;

      if (selectedTag) {
        const tagLower = selectedTag.toLowerCase();
        const hay = `${v.title} ${v.category} ${v.description} ${getTagsForVideo(v).join(' ')}`.toLowerCase();
        if (!hay.includes(tagLower) && tagLower !== 'director cut' && tagLower !== '4k ultra hd') {
          return false;
        }
        if (tagLower === '4k ultra hd' && !v.is4K) return false;
      }

      return true;
    });

    if (sortMode === 'viewed') {
      list = [...list].sort((a, b) => b.views - a.views);
    } else if (sortMode === 'rated') {
      list = [...list].sort((a, b) => b.likes - a.likes);
    }

    return list;
  }, [creatorVideos, durationFilter, selectedTag, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredVideos.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVideos = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredVideos.slice(start, start + PAGE_SIZE);
  }, [filteredVideos, safePage]);

  const isSubscribed = !!followedCreators[creatorName];
  const visibleTags = tagsExpanded ? profile.tags : profile.tags.slice(0, 12);

  const durationLabels: Record<DurationFilter, string> = {
    any: 'Any duration',
    short: 'Under 6 min',
    medium: '6–15 min',
    long: '15+ min',
  };

  const handleTopListClick = (label: string, idx: number) => {
    setSelectedTag(null);
    if (idx === 0) setSortMode('rated');
    else if (idx === 1) setSortMode('viewed');
    else setSortMode('recent');
    setCurrentPage(1);
    showToast(`Sorted by ${label}`);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setMessageOpen(false);
    setMessageText('');
    showToast(`Message sent to ${profile.name}`);
  };

  const handleSaveProfileInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileOverrides({
      name: editName.trim() || baseProfile.name,
      city: editCity.trim() || baseProfile.city,
      state: editState.trim() || baseProfile.state,
      country: editCountry,
      discipline: editDiscipline,
      specialty: editDiscipline,
    });
    setEditOpen(false);
    showToast('Creator profile details updated');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-8 sm:space-y-10">
      {/* Toast Notification (clears mobile bottom nav) */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 px-4 py-3 sm:py-2.5 rounded-[40px] bg-[var(--pb-accent)] text-white text-xs font-bold shadow-lg text-center sm:text-left">
          {toast}
        </div>
      )}

      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[var(--pb-text-muted)]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] font-bold transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
        <span aria-hidden="true">/</span>
        <span>Creators</span>
        <span aria-hidden="true">/</span>
        <span className="text-[var(--pb-text-tertiary)] truncate">{profile.name}</span>
      </div>

      {/* Main 2-Column Layout: Left 4-Col Video Grid | Right Sticky 300px Profile Card */}
      <div className="flex flex-col-reverse lg:flex-row items-start gap-7">
        {/* LEFT COLUMN: Videos Heading, Sort Bar, Video Grid, Pagination */}
        <div className="w-full lg:flex-1 min-w-0 space-y-5">
          {/* Sorting Bar */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl tracking-wide uppercase text-[var(--pb-text-primary)]">
              Videos
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--pb-border)]">
              <div className="flex items-center gap-5 sm:gap-6 text-sm font-bold overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'recent', label: 'Most Recent' },
                    { id: 'viewed', label: 'Most Viewed' },
                    { id: 'rated', label: 'Best Rated' },
                  ] as const
                ).map((tab) => {
                  const active = sortMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSortMode(tab.id);
                        setCurrentPage(1);
                      }}
                      className={`pb-3 -mb-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-[var(--pb-accent)] border-[var(--pb-accent)]'
                          : 'text-[var(--pb-text-muted)] border-transparent hover:text-[var(--pb-text-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Right-aligned Any duration ▾ pill */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDurationMenuOpen((o) => !o)}
                  aria-expanded={durationMenuOpen}
                  className="h-8 px-3.5 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-xs font-bold text-[var(--pb-text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{durationLabels[durationFilter]}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
                </button>
                {durationMenuOpen && (
                  <div className="absolute right-0 mt-2 w-40 py-1.5 rounded-xl bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-30">
                    {(['any', 'short', 'medium', 'long'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setDurationFilter(opt);
                          setCurrentPage(1);
                          setDurationMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          durationFilter === opt
                            ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                            : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                        }`}
                      >
                        {durationLabels[opt]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {selectedTag && (
              <div className="flex items-center gap-2 text-xs text-[var(--pb-text-muted)] pt-1">
                <span>Filtered by tag:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTag(null);
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[40px] bg-[var(--pb-accent-tint)] text-[var(--pb-accent)] font-bold cursor-pointer"
                >
                  <span>{selectedTag}</span>
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* 1-Col Mobile / 4-Col Desktop Video Grid */}
          {paginatedVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-[12px] gap-y-[2px] sm:gap-y-[20px]">
              {paginatedVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isLiked={!!likedIds[video.id]}
                  onToggleLike={onToggleLike}
                  onSelectVideo={onSelectVideo}
                  onSelectCreator={() => showToast(`Viewing ${profile.name}'s channel`)}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 px-6 rounded-[14px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] text-center space-y-3">
              <p className="font-display text-xl text-[var(--pb-text-primary)]">
                No videos match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setDurationFilter('any');
                  setSelectedTag(null);
                  setCurrentPage(1);
                }}
                className="h-11 sm:h-9 px-5 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Show All Creator Videos
              </button>
            </div>
          )}

          {/* Pagination Row: Touch-Friendly Circles + Video Count Right */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="hidden sm:block w-24" aria-hidden="true" />

            <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Creator videos pagination">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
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
                    className={`w-11 h-11 sm:w-9 sm:h-9 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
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
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] disabled:opacity-40 disabled:pointer-events-none text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>

            <p className="text-xs text-[var(--pb-text-muted)] tabular-nums sm:w-24 sm:text-right">
              {selectedTag || durationFilter !== 'any'
                ? `${filteredVideos.length} videos`
                : `${profile.videoCount} videos`}
            </p>
          </div>
        </div>

        {/* RIGHT STICKY PROFILE CARD (300px on lg+; compact mobile header card on <lg) */}
        <aside
          className="w-full lg:w-[300px] shrink-0 lg:sticky lg:top-8 self-start rounded-[12px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] p-4 space-y-4"
          aria-label={`${profile.name} profile`}
        >
          {/* Compact horizontal hero row on mobile, stacked portrait + identity on lg+ */}
          <div className="flex lg:block items-start gap-3.5">
            {/* 1:1.27 Portrait */}
            <div className="relative w-24 sm:w-28 lg:w-full aspect-[100/127] rounded-[8px] overflow-hidden bg-[var(--pb-surface)] shrink-0">
              <CreatorPortrait
                seed={profile.avatarSeed}
                palette={profile.palette}
                name={profile.name}
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2.5 lg:mt-4">
              {/* H1 Name (26px Londrina Solid) + Handle + Location */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-[26px] leading-tight text-[var(--pb-text-primary)] truncate">
                    {profile.name}
                  </h1>
                  {profile.verified && (
                    <span
                      className="w-5 h-5 rounded-full bg-[var(--pb-accent)] text-white inline-flex items-center justify-center shrink-0"
                      title="Verified Creator"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--pb-text-muted)] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span>{profile.handle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {profile.city}, {profile.country}
                  </span>
                </p>
              </div>

              {/* Accent Subscribe Pill + Quick Message */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFollow(creatorName)}
                  className={`flex-1 h-11 lg:h-10 rounded-[40px] text-sm font-bold transition-colors cursor-pointer ${
                    isSubscribed
                      ? 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-accent)] border border-[var(--pb-accent)]'
                      : 'bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] active:bg-[var(--pb-accent-active)] text-white'
                  }`}
                >
                  {isSubscribed ? 'Subscribed ✓' : 'Subscribe'}
                </button>
                <button
                  type="button"
                  onClick={() => setMessageOpen(true)}
                  aria-label={`Message ${profile.name}`}
                  title={`Message ${profile.name}`}
                  className="w-11 h-11 lg:w-10 lg:h-10 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3-Up Stat Block with 1px rules above and below */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-[var(--pb-border)] text-center tabular-nums">
            <div>
              <p className="text-[16px] font-bold leading-tight text-[var(--pb-text-primary)]">
                {formatCompactNumber(profile.subscribers + (isSubscribed ? 1 : 0))}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--pb-text-muted)] mt-0.5">
                Subscribers
              </p>
            </div>
            <div>
              <p className="text-[16px] font-bold leading-tight text-[var(--pb-text-primary)]">
                {profile.videoCount}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--pb-text-muted)] mt-0.5">
                Videos
              </p>
            </div>
            <div>
              <p className="text-[16px] font-bold leading-tight text-[var(--pb-text-primary)]">
                {profile.profileViews}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--pb-text-muted)] mt-0.5">
                Profile views
              </p>
            </div>
          </div>

          {/* Bio Text (5 lines + Read more toggle) */}
          <div className="space-y-1.5">
            <p
              className={`text-xs leading-relaxed text-[var(--pb-text-tertiary)] ${
                bioExpanded ? '' : 'line-clamp-5'
              }`}
            >
              {profile.bio}
            </p>
            <button
              type="button"
              onClick={() => setBioExpanded((b) => !b)}
              className="text-xs font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] transition-colors cursor-pointer"
            >
              {bioExpanded ? 'Show less' : 'Read more'}
            </button>
          </div>

          {/* Four Dashed-Underlined Top-List Links */}
          <div className="space-y-1.5 pt-1">
            {profile.topLists.slice(0, 4).map((listLabel, idx) => (
              <div key={listLabel}>
                <button
                  type="button"
                  onClick={() => handleTopListClick(listLabel, idx)}
                  className="text-xs font-bold text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)] border-b border-dashed border-[var(--pb-border-strong)] hover:border-[var(--pb-accent)] pb-0.5 transition-colors text-left cursor-pointer"
                >
                  {listLabel}
                </button>
              </div>
            ))}
          </div>

          {/* Five Circular Social / Channel Icons */}
          <div className="flex items-center gap-2.5 sm:gap-2 pt-1">
            {[
              { icon: Globe, label: 'Portfolio site', action: () => showToast(`Opened ${profile.handle} studio link`) },
              { icon: Film, label: 'Showreel feed', action: () => setSortMode('viewed') },
              { icon: Headphones, label: 'Audio channel', action: () => showToast('Spatial audio profile active') },
              { icon: Mail, label: 'Direct message', action: () => setMessageOpen(true) },
              {
                icon: Share2,
                label: 'Share profile',
                action: () => {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  showToast('Creator profile link copied');
                },
              },
            ].map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                type="button"
                onClick={action}
                title={label}
                aria-label={label}
                className="w-10 h-10 lg:w-[30px] lg:h-[30px] rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-accent)] text-[var(--pb-text-primary)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
              </button>
            ))}
          </div>

          {/* Accent Claim Profile / Edit Info Trigger */}
          <div>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--pb-accent)] hover:text-[var(--pb-accent-hover)] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Claim profile</span>
            </button>
          </div>

          {/* Categories / Tags Chip List + Dashed Accent Show More */}
          <div className="pt-2 border-t border-[var(--pb-border)] space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--pb-text-primary)]">
              Categories
            </p>
            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSelectedTag((prev) => (prev === tag ? null : tag));
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-[6px] text-[11px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--pb-accent)] bg-[var(--pb-accent)] text-white'
                        : 'border-[var(--pb-border)] text-[var(--pb-text-tertiary)] hover:border-[var(--pb-accent)] hover:text-[var(--pb-accent)]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setTagsExpanded((t) => !t)}
                className="px-2.5 py-1 rounded-[6px] text-[11px] font-bold border border-dashed border-[var(--pb-accent)] text-[var(--pb-accent)] hover:bg-[var(--pb-accent-tint)] transition-colors cursor-pointer"
              >
                {tagsExpanded ? 'Show Less' : 'Show More'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Full-Width Page Description */}
      <section
        aria-label="Channel description"
        className="pt-6 border-t border-[var(--pb-border)] text-xs sm:text-sm leading-relaxed text-[var(--pb-text-muted)] max-w-[100ch]"
      >
        <p>{profile.pageDescription}</p>
      </section>

      {/* MODAL 1: Send Message Modal (bottom sheet on mobile, centered card on sm+) */}
      {messageOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="send-message-title"
          onClick={() => setMessageOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[14px] bg-[var(--pb-bg-elevated)] border-t sm:border border-[var(--pb-border)] px-5 pt-3 pb-7 sm:p-6 space-y-4 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--pb-border-strong)] mx-auto sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3">
              <h2
                id="send-message-title"
                className="font-display text-2xl text-[var(--pb-text-primary)]"
              >
                Message {profile.name}
              </h2>
              <button
                type="button"
                onClick={() => setMessageOpen(false)}
                aria-label="Close message dialog"
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] flex items-center justify-center text-[var(--pb-text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[var(--pb-text-muted)]">
                  <label htmlFor="creator-msg-input" className="font-bold">
                    Message text
                  </label>
                  <span className="tabular-nums">{messageText.length} / 400</span>
                </div>
                <textarea
                  id="creator-msg-input"
                  rows={4}
                  maxLength={400}
                  required
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Write a note or collaboration inquiry for ${profile.name}...`}
                  className="w-full p-3.5 rounded-[12px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none resize-none"
                />
              </div>

              {/* 14 Emoji Squares */}
              <div className="grid grid-cols-7 gap-1.5">
                {MESSAGE_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() =>
                      setMessageText((prev) => (prev.length + 2 <= 400 ? `${prev}${emoji}` : prev))
                    }
                    className="h-10 sm:h-9 rounded-[8px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] flex items-center justify-center text-base transition-colors cursor-pointer"
                    aria-label={`Insert ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!messageText.trim()}
                className="w-full h-11 sm:h-10 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] disabled:opacity-45 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Info / Claim Profile Modal (bottom sheet on mobile, centered card on sm+) */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[14px] bg-[var(--pb-bg-elevated)] border-t sm:border border-[var(--pb-border)] px-5 pt-3 pb-7 sm:p-6 space-y-5 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--pb-border-strong)] mx-auto sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3">
              <h2
                id="edit-profile-title"
                className="font-display text-2xl text-[var(--pb-text-primary)]"
              >
                Edit Creator Info
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile dialog"
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] flex items-center justify-center text-[var(--pb-text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfileInfo} className="space-y-4">
              {/* Circular Avatar Preview */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-[var(--pb-surface)] ring-2 ring-[var(--pb-accent)] shrink-0">
                  <CreatorPortrait
                    seed={profile.avatarSeed}
                    palette={profile.palette}
                    name={profile.name}
                  />
                </div>
                <div className="text-xs text-[var(--pb-text-muted)]">
                  <p className="font-bold text-sm text-[var(--pb-text-primary)]">{profile.handle}</p>
                  <p>Update studio metadata shown on this channel.</p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--pb-text-tertiary)]">Stage name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-4 rounded-[40px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--pb-text-tertiary)]">City</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full h-10 px-4 rounded-[40px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--pb-text-tertiary)]">State / Region</label>
                  <input
                    type="text"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full h-10 px-4 rounded-[40px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--pb-text-tertiary)]">Country</label>
                  <select
                    value={editCountry}
                    onChange={(e) => setEditCountry(e.target.value)}
                    className="w-full h-10 px-4 rounded-[40px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c} className="bg-[#1d1119] text-[#f2f2f2]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--pb-text-tertiary)]">
                    Primary discipline
                  </label>
                  <select
                    value={editDiscipline}
                    onChange={(e) =>
                      setEditDiscipline(e.target.value as Exclude<VideoCategory, 'All'>)
                    }
                    className="w-full h-10 px-4 rounded-[40px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c} className="bg-[#1d1119] text-[#f2f2f2]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="h-10 px-5 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-sm font-bold text-[var(--pb-text-primary)] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-6 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Save Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
