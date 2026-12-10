"use client";
import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Sun,
  Moon,
  Radio,
  ArrowUp,
  ChevronDown,
  X,
  Globe,
  User,
  Menu,
  Sparkles,
  Film,
  Compass,
  Play,
  RotateCcw,
  Users,
} from 'lucide-react';
import { CATEGORIES, NEWEST_CREATORS, VideoCategory } from '../../data/pimp-catalog';

export type NavFilterMode = 'all' | '4k' | 'trending' | 'live';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeCategory: VideoCategory;
  onSelectCategory: (cat: VideoCategory) => void;
  filterMode: NavFilterMode;
  onSelectFilterMode: (mode: NavFilterMode) => void;
  onOpenUpload: () => void;
  onWatchLive: () => void;
  onResetHome: () => void;
  onScrollToCreators: () => void;
  onOpenVideosPage?: (preset?: 'recent' | 'viewed' | '4k' | 'rated') => void;
  onOpenCreatorsDirectory?: (preset?: 'all' | 'verified' | 'collab') => void;
  onOpenMyProfile?: () => void;
  onSelectCreator?: (creatorName: string) => void;
  onSearchTag?: (tag: string) => void;
  onSwitchSection?: (section: 'lust' | 'jax' | 'fans') => void;
  uploadedCount: number;
  activeRoute?: 'home' | 'video' | 'videos' | 'creator' | 'creators' | 'user' | 'tag' | 'category';
}

const LANGUAGES = ['EN', 'ES', 'FR', 'DE', 'JA'] as const;

const CURATED_CINEMA_TAGS = [
  '4K Ultra HD',
  'Anamorphic',
  '35mm Film',
  'Spatial Audio',
  'Single Take',
  'Shader Breakdowns',
  'Stop-Motion',
  'Hardware Synth',
  'Title Craft',
  'Field Docs',
  'Color Grading',
  'Studio Lighting',
  'Macro Lens',
  'Time-Lapse',
  '24fps Cinema',
  'Sound Design',
  'Director Cut',
  'Live Coding',
  'Minimalist',
  'Architectural',
  'Staff Picks',
  '1080p HD',
];

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
  filterMode,
  onSelectFilterMode,
  onOpenUpload,
  onWatchLive,
  onResetHome,
  onScrollToCreators,
  onOpenVideosPage,
  onOpenCreatorsDirectory,
  onOpenMyProfile,
  onSelectCreator,
  onSearchTag,
  onSwitchSection,
  uploadedCount,
  activeRoute = 'home',
}) => {
  const [openMenu, setOpenMenu] = useState<
    'lang' | 'account' | 'videos' | 'creators' | 'categories' | null
  >(null);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('EN');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchInputRef.current?.focus(), 40);
    }
  }, [mobileSearchOpen]);

  const isHomeActive =
    activeRoute === 'home' && activeCategory === 'All' && filterMode === 'all' && !searchQuery;

  const cycleLanguage = () => {
    const idx = LANGUAGES.indexOf(language);
    setLanguage(LANGUAGES[(idx + 1) % LANGUAGES.length]);
  };

  return (
    <>
      <header
        ref={navRef}
        className="relative z-40 border-b border-[var(--pb-border)] transition-colors"
        style={{ backgroundColor: theme === 'dark' ? '#161015' : '#ffffff' }}
      >
        {/* HERO ROW: Mobile 3-zone collapsed bar (< lg) / Desktop 3-col bar (lg+) */}
        <div className="max-w-[1440px] mx-auto px-[7px] sm:px-6 lg:px-8 h-12 sm:h-14 lg:h-[76px] flex items-center justify-between gap-2 sm:gap-3 lg:gap-8">
          {/* MOBILE LEFT: Hamburger + Search Toggle */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                mobileSearchOpen || searchQuery.trim()
                  ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                  : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
              }`}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* LOGO: Centered on mobile (< lg), left-aligned on desktop (lg+) */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onResetHome();
            }}
            className="flex items-center gap-2 lg:gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-accent)] rounded-lg py-1 cursor-pointer"
            aria-label="PlumReel Home"
          >
            <span className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-[var(--pb-accent)] flex items-center justify-center text-white transition-transform duration-150 group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 lg:w-5 lg:h-5 fill-current" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
            <span className="font-display text-[22px] lg:text-[28px] leading-none tracking-wide text-[var(--pb-text-primary)] whitespace-nowrap">
              PlumReel
            </span>
          </button>

          {/* SECTION SWITCHER (Lust / Jax / Fans) */}
          {onSwitchSection && (
            <div
              className="hidden lg:inline-flex items-center p-1 rounded-[40px] bg-[var(--pb-input-bg)] border border-[var(--pb-border)] shrink-0"
              role="group"
              aria-label="Switch XiLust section"
            >
              <button
                type="button"
                onClick={() => onSwitchSection('lust')}
                className="h-8 px-3 rounded-[40px] text-xs font-bold text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer whitespace-nowrap"
              >
                🔥 Lust
              </button>
              <button
                type="button"
                onClick={() => onSwitchSection('jax')}
                className="h-8 px-3 rounded-[40px] text-xs font-bold text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer whitespace-nowrap"
              >
                🌸 Jax
              </button>
              <button
                type="button"
                aria-current="page"
                onClick={onResetHome}
                className="h-8 px-3 rounded-[40px] text-xs font-bold bg-[var(--pb-accent)] text-white shadow-sm cursor-pointer whitespace-nowrap"
              >
                ⭐ Fans
              </button>
            </div>
          )}

          {/* DESKTOP CENTER: Pill Search Field (40px tall, 30px radius) */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="hidden lg:flex flex-1 max-w-xl items-center relative"
            role="search"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search films, motion reels, or creators..."
              aria-label="Search videos and creators"
              className="w-full h-10 pl-5 pr-20 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-transparent focus:border-[var(--pb-accent)] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-11 w-7 h-7 rounded-full flex items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 w-7 h-7 rounded-full flex items-center justify-center bg-[var(--pb-surface)] text-[var(--pb-text-tertiary)] hover:text-[var(--pb-accent)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* RIGHT ACTION CLUSTER */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Language Selector */}
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'lang' ? null : 'lang')}
                aria-expanded={openMenu === 'lang'}
                aria-label="Select language"
                className="h-10 px-3 rounded-[40px] flex items-center gap-1.5 text-xs font-bold bg-[var(--pb-input-bg)] hover:bg-[var(--pb-surface)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-[var(--pb-surface)] flex items-center justify-center">
                  <Globe className="w-3 h-3 text-[var(--pb-accent)]" />
                </span>
                <span>{language}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--pb-text-muted)]" />
              </button>
              {openMenu === 'lang' && (
                <div className="absolute right-0 mt-2 w-28 max-h-56 overflow-y-auto py-1.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setOpenMenu(null);
                      }}
                      className={`w-full text-left px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        language === lang
                          ? 'text-[var(--pb-accent)] bg-[var(--pb-accent-tint)]'
                          : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Theme Toggle Circle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="hidden lg:flex w-10 h-10 rounded-full items-center justify-center bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] transition-colors shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Desktop Secondary Pill: Watch Live */}
            <button
              type="button"
              onClick={onWatchLive}
              className="hidden lg:inline-flex h-10 px-4 rounded-[40px] items-center gap-2 text-xs font-bold uppercase tracking-wide bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-[var(--pb-accent)]" />
              <span>Watch Live</span>
            </button>

            {/* Desktop Primary Solid Accent Pill: Upload (No Earning) */}
            <button
              type="button"
              onClick={onOpenUpload}
              className="hidden lg:inline-flex h-10 px-5 rounded-[40px] items-center gap-1.5 text-xs font-bold uppercase tracking-wide bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] active:bg-[var(--pb-accent-active)] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Upload</span>
              <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            {/* Mobile Creators Directory Quick Button */}
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMobileMenuOpen(false);
                if (onOpenCreatorsDirectory) {
                  onOpenCreatorsDirectory('all');
                } else {
                  onScrollToCreators();
                }
              }}
              aria-label="Browse creators directory"
              aria-current={activeRoute === 'creators' || activeRoute === 'creator' ? 'page' : undefined}
              className={`lg:hidden w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                activeRoute === 'creators' || activeRoute === 'creator'
                  ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                  : 'bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)]'
              }`}
            >
              <Users className="w-4 h-4" />
            </button>

            {/* Account Circle (Visible on both mobile & desktop) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'account' ? null : 'account')}
                aria-label="Viewer account menu"
                aria-expanded={openMenu === 'account'}
                className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-[var(--pb-surface)] hover:ring-2 hover:ring-[var(--pb-accent)] flex items-center justify-center text-[var(--pb-text-primary)] transition-all shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4" />
              </button>
              {openMenu === 'account' && (
                <div className="absolute right-0 mt-2 w-56 py-2 rounded-[10px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-50">
                  <div className="px-4 py-2 border-b border-[var(--pb-border)]">
                    <p className="text-sm font-bold text-[var(--pb-text-primary)]">Studio Guest</p>
                    <p className="text-xs text-[var(--pb-text-muted)] tabular-nums">
                      {uploadedCount} {uploadedCount === 1 ? 'reel' : 'reels'} published
                    </p>
                  </div>
                  {onOpenMyProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onOpenMyProfile();
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm font-bold text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                    >
                      My Viewer Profile
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenUpload();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                  >
                    Publish a New Video
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onToggleTheme();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                  >
                    Theme: {theme === 'dark' ? 'Dark Plum' : 'Light Studio'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* COLLAPSIBLE MOBILE SEARCH FIELD (appears when magnifier toggled or query non-empty) */}
        {(mobileSearchOpen || searchQuery.trim() !== '') && (
          <div className="lg:hidden px-[7px] sm:px-4 pb-2">
            <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center" role="search">
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search films, motion reels, or creators..."
                aria-label="Search videos"
                className="w-full h-10 pl-4 pr-16 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-transparent focus:border-[var(--pb-accent)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-9 w-8 h-8 rounded-full flex items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Search className="w-4 h-4 text-[var(--pb-text-muted)] absolute right-3.5 pointer-events-none" />
            </form>
          </div>
        )}

        {/* DESKTOP PRIMARY NAV ROW (40px height, 15px bold items, clean dropdowns, zero ads/earning) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:block border-t border-[var(--pb-border)]"
        >
          <div className="max-w-[1440px] mx-auto px-8 h-10 flex items-center justify-between gap-6">
            {/* Left-aligned Primary Nav Items */}
            <div className="flex items-center gap-7">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onResetHome();
                }}
                className={`text-[15px] font-bold transition-colors cursor-pointer ${
                  isHomeActive
                    ? 'text-[var(--pb-accent)]'
                    : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                }`}
              >
                Home
              </button>

              {/* Videos Link + Dropdown */}
              <div className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    if (onOpenVideosPage) {
                      onOpenVideosPage('recent');
                    } else {
                      onSelectCategory('All');
                      onSelectFilterMode('all');
                    }
                  }}
                  className={`text-[15px] font-bold transition-colors cursor-pointer pr-1 ${
                    openMenu === 'videos' || activeRoute === 'videos' || filterMode !== 'all'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  Videos
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'videos' ? null : 'videos')}
                  aria-expanded={openMenu === 'videos'}
                  aria-label="Toggle videos menu"
                  className={`p-0.5 rounded transition-colors cursor-pointer ${
                    openMenu === 'videos' || activeRoute === 'videos' || filterMode !== 'all'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openMenu === 'videos' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openMenu === 'videos' && (
                  <div className="absolute left-0 top-full mt-2 w-48 py-1.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-50">
                    {[
                      { label: 'All Videos', preset: 'recent' as const, mode: 'all' as NavFilterMode },
                      { label: 'Trending Now', preset: 'viewed' as const, mode: 'trending' as NavFilterMode },
                      { label: '4K Ultra HD', preset: '4k' as const, mode: '4k' as NavFilterMode },
                      { label: 'Live Sessions', preset: null, mode: 'live' as NavFilterMode },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          if (opt.preset && onOpenVideosPage) {
                            onOpenVideosPage(opt.preset);
                          } else {
                            onSelectCategory('Live Sessions');
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2 text-[13px] font-bold transition-colors cursor-pointer ${
                          filterMode === opt.mode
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

              {/* Creators Directory Link + Dropdown */}
              <div className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    if (onOpenCreatorsDirectory) {
                      onOpenCreatorsDirectory('all');
                    } else {
                      onScrollToCreators();
                    }
                  }}
                  className={`text-[15px] font-bold transition-colors cursor-pointer pr-1 ${
                    openMenu === 'creators' || activeRoute === 'creator' || activeRoute === 'creators'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  Creators
                </button>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'creators' ? null : 'creators')}
                  aria-expanded={openMenu === 'creators'}
                  aria-label="Toggle creators menu"
                  className={`p-0.5 rounded transition-colors cursor-pointer ${
                    openMenu === 'creators' || activeRoute === 'creator' || activeRoute === 'creators'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openMenu === 'creators' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openMenu === 'creators' && (
                  <div className="absolute left-0 top-full mt-2 w-60 py-1.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-50">
                    <div className="border-b border-[var(--pb-border)] pb-1 mb-1">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          if (onOpenCreatorsDirectory) {
                            onOpenCreatorsDirectory('all');
                          } else {
                            onScrollToCreators();
                          }
                        }}
                        className="w-full text-left px-3.5 py-2 text-[13px] font-bold text-[var(--pb-accent)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                      >
                        All Creators Directory
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          if (onOpenCreatorsDirectory) {
                            onOpenCreatorsDirectory('verified');
                          } else {
                            onScrollToCreators();
                          }
                        }}
                        className="w-full text-left px-3.5 py-1.5 text-[13px] font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                      >
                        Verified Studios
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          if (onOpenCreatorsDirectory) {
                            onOpenCreatorsDirectory('collab');
                          } else {
                            onScrollToCreators();
                          }
                        }}
                        className="w-full text-left px-3.5 py-1.5 text-[13px] font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                      >
                        Open to Collab
                      </button>
                    </div>
                    <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)]">
                      Featured Channels
                    </p>
                    {NEWEST_CREATORS.map((creator) => (
                      <button
                        key={creator.id}
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          if (onSelectCreator) {
                            onSelectCreator(creator.name);
                          } else {
                            onScrollToCreators();
                          }
                        }}
                        className="w-full text-left px-3.5 py-1.5 text-[13px] text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="truncate font-bold">{creator.name}</span>
                        <span className="text-[11px] text-[var(--pb-text-muted)] truncate ml-2">
                          {creator.specialty}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Categories 3-Column Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'categories' ? null : 'categories')}
                  aria-expanded={openMenu === 'categories'}
                  className={`flex items-center gap-1 text-[15px] font-bold transition-colors cursor-pointer ${
                    openMenu === 'categories' || activeCategory !== 'All' || activeRoute === 'tag' || activeRoute === 'category'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openMenu === 'categories' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openMenu === 'categories' && (
                  <div className="absolute left-0 top-full mt-2 w-[540px] p-3.5 rounded-[8px] bg-[var(--pb-bg-elevated)] border border-[var(--pb-border)] shadow-xl z-50 space-y-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)] mb-1.5 px-1">
                        Film & Studio Channels
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              onSelectCategory(cat);
                            }}
                            className={`text-left px-2.5 py-1.5 rounded-md text-[13px] font-bold transition-colors cursor-pointer ${
                              activeCategory === cat
                                ? 'bg-[var(--pb-accent-tint)] text-[var(--pb-accent)]'
                                : 'text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)]'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--pb-border)]">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--pb-text-muted)] mb-1.5 px-1">
                        Craft & Format Tags
                      </p>
                      <div className="grid grid-cols-3 gap-x-2 gap-y-1">
                        {CURATED_CINEMA_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              if (onSearchTag) {
                                onSearchTag(tag);
                              } else {
                                onSearchChange(tag);
                              }
                            }}
                            className="text-left px-2.5 py-1 rounded-md text-[12px] text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] truncate transition-colors cursor-pointer"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right-aligned Clean Utility Shortcuts (No Ads, No Earning, No Partner Links) */}
            <div className="flex items-center gap-5 text-[13px] font-bold">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  onSelectFilterMode(filterMode === '4k' ? 'all' : '4k');
                }}
                className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                  filterMode === '4k'
                    ? 'text-[var(--pb-accent)]'
                    : 'text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>4K Reels</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  onSelectFilterMode(filterMode === 'trending' ? 'all' : 'trending');
                }}
                className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                  filterMode === 'trending'
                    ? 'text-[var(--pb-accent)]'
                    : 'text-[var(--pb-text-tertiary)] hover:text-[var(--pb-text-primary)]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Trending</span>
              </button>

              {onOpenMyProfile && (
                <button
                  type="button"
                  onClick={onOpenMyProfile}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeRoute === 'user'
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>My Profile</span>
                </button>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* MOBILE FULL-HEIGHT LEFT SLIDE-OVER DRAWER (Ad-Free, Zero Earning, SFW) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Left Slide-Over Panel */}
          <div
            className="relative z-10 w-full max-w-[390px] h-full overflow-y-auto flex flex-col border-r border-[var(--pb-border)] shadow-2xl"
            style={{ backgroundColor: theme === 'dark' ? '#161015' : '#ffffff' }}
          >
            {/* 1. Drawer Header: Outlined ✕ left, Centered Logo + Heart, Outlined Account Circle right */}
            <div className="px-4 h-14 flex items-center justify-between border-b border-[var(--pb-border)] shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-md border border-[var(--pb-border-strong)] flex items-center justify-center text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onResetHome();
                }}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <span className="font-display text-[21px] leading-none tracking-wide text-[var(--pb-text-primary)]">
                  PlumReel
                </span>
                <span className="w-4 h-4 rounded-full bg-[var(--pb-accent)] flex items-center justify-center text-white -mt-1.5">
                  <svg viewBox="0 0 24 24" className="w-2.5 h-2.5 fill-current" aria-hidden="true">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenMyProfile) onOpenMyProfile();
                }}
                aria-label="My Viewer Profile"
                className="w-8 h-8 rounded-full border border-[var(--pb-border-strong)] flex items-center justify-center text-[var(--pb-text-primary)] hover:border-[var(--pb-accent)] transition-colors cursor-pointer"
              >
                <User className="w-4 h-4" />
              </button>
            </div>

            {/* 2. Full-Width 40px Search Input Inside Drawer */}
            <div className="px-4 pt-3.5 pb-2 border-b border-[var(--pb-border)]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                }}
                className="relative flex items-center"
                role="search"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search films, motion reels, or creators..."
                  aria-label="Search inside menu"
                  className="w-full h-10 pl-4 pr-14 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-9 w-7 h-7 rounded-full flex items-center justify-center text-[var(--pb-text-muted)] hover:text-[var(--pb-text-primary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <Search className="w-4 h-4 text-[var(--pb-text-muted)] absolute right-3.5 pointer-events-none" />
              </form>
            </div>

            {/* 4. Mobile Section Switcher + Muted Breadcrumb */}
            {onSwitchSection && (
              <div className="px-4 pt-3 pb-1">
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[40px] bg-[var(--pb-input-bg)] border border-[var(--pb-border)]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSwitchSection('lust');
                    }}
                    className="h-9 rounded-[40px] text-xs font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                  >
                    🔥 Lust
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSwitchSection('jax');
                    }}
                    className="h-9 rounded-[40px] text-xs font-bold text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface)] transition-colors cursor-pointer"
                  >
                    🌸 Jax
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-9 rounded-[40px] text-xs font-bold bg-[var(--pb-accent)] text-white cursor-pointer"
                  >
                    ⭐ Fans
                  </button>
                </div>
              </div>
            )}
            <div className="pt-4 pb-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--pb-text-muted)]">
                PlumReel · Ad-Free Indie Cinema
              </p>
            </div>

            {/* 5. Seven Stacked Display Links (Londrina Solid, uppercase, centered) */}
            <nav className="px-6 py-2 flex flex-col items-center gap-3.5" aria-label="Main drawer links">
              {[
                {
                  label: 'Home',
                  active: isHomeActive,
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onResetHome();
                  },
                },
                {
                  label: 'Videos',
                  active: activeRoute === 'videos',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    if (onOpenVideosPage) {
                      onOpenVideosPage('recent');
                    } else {
                      onSelectCategory('All');
                      onSelectFilterMode('all');
                    }
                  },
                },
                {
                  label: 'Creators',
                  active: activeRoute === 'creator' || activeRoute === 'creators',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    if (onOpenCreatorsDirectory) {
                      onOpenCreatorsDirectory('all');
                    } else {
                      onScrollToCreators();
                    }
                  },
                },
                {
                  label: 'Cinematography',
                  active: (activeRoute === 'home' || activeRoute === 'category') && activeCategory === 'Cinematography',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onSelectCategory('Cinematography');
                  },
                },
                {
                  label: 'Motion Design',
                  active: (activeRoute === 'home' || activeRoute === 'category') && activeCategory === 'Motion Design',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onSelectCategory('Motion Design');
                  },
                },
                {
                  label: '3D Animation',
                  active: (activeRoute === 'home' || activeRoute === 'category') && activeCategory === '3D Animation',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onSelectCategory('3D Animation');
                  },
                },
                {
                  label: 'Short Films',
                  active: (activeRoute === 'home' || activeRoute === 'category') && activeCategory === 'Short Films',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onSelectCategory('Short Films');
                  },
                },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.onClick}
                  className={`font-display text-[18px] uppercase tracking-[0.09em] transition-colors cursor-pointer ${
                    link.active
                      ? 'text-[var(--pb-accent)]'
                      : 'text-[var(--pb-text-primary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* 6. Action Pills + Theme/Language Circles Between Them (Zero Earning / Ads) */}
            <div className="px-6 pt-4 pb-5 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenUpload();
                }}
                className="w-full max-w-[220px] h-10 rounded-[40px] bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white font-display text-[14px] uppercase tracking-[0.08em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Upload</span>
                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onWatchLive();
                }}
                className="w-full max-w-[220px] h-10 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] font-display text-[14px] uppercase tracking-[0.08em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Watch Live</span>
                <Play className="w-3.5 h-3.5 fill-current text-[var(--pb-accent)]" />
              </button>

              {/* Centered Theme Circle & Language Circle */}
              <div className="flex items-center justify-center gap-3 py-1">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="w-9 h-9 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={cycleLanguage}
                  aria-label={`Change language (current ${language})`}
                  className="h-9 px-3 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[var(--pb-accent)]" />
                  <span>{language}</span>
                </button>
              </div>

              {onOpenMyProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenMyProfile();
                  }}
                  className="w-full max-w-[220px] h-10 rounded-[40px] bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] font-display text-[14px] uppercase tracking-[0.08em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[var(--pb-accent)]" />
                  <span>My Viewer Profile</span>
                </button>
              )}
            </div>

            {/* 7. Clean Secondary Utility Row (No Ads, No Partner Links) */}
            <div className="mt-auto px-6 py-4 border-t border-[var(--pb-border)] flex items-center justify-center gap-5 text-[11px] font-bold text-[var(--pb-text-muted)]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onResetHome();
                }}
                className="flex items-center gap-1.5 hover:text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectFilterMode('trending');
                }}
                className="flex items-center gap-1.5 hover:text-[var(--pb-text-primary)] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Trending</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
