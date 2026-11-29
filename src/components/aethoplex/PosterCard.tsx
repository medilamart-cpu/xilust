"use client";

import { Star, Plus, Check, Play, Film, Clock, Sparkles, Eye, Heart, Flame } from "lucide-react";
import React, { useState, useEffect, useRef, createContext, useContext } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { GeneratedArt } from "./GeneratedArt";
import { formatStudioLabel } from "@/lib/studio-label";
import { SPRING_BOUNCY } from "@/lib/motion";

/* ---------- unified card model ---------- */

export interface CardModel {
  key: string;
  id?: number;
  section?: "lust" | "jax" | "fans";
  slug?: string;
  code?: string;
  name: string;
  kind: "FILM" | "SERIES";
  year: number;
  rating: number;
  posterUrl: string | null;
  backdropUrl?: string | null;
  fallbackUrl?: string | null;
  overview?: string;
  popularity?: number;
  views_30d?: number;
  views_7d?: number;
  likes_total?: number;
  likes_30d?: number;
  trending_score?: number;
  previewVideoUrl?: string | null;
  studios?: string[];
  actors?: string[];
  categories?: string[];
  tags?: string[];
  sourcesCount?: number;
  uploadedAt?: string;
  durationSeconds?: number | null;
}

import { formatVideoDuration, extractCleanTitleAndDate, formatRelativeUploadTime } from "@/lib/video-utils";
export { formatVideoDuration, extractCleanTitleAndDate };

export function cardOfItem(item: any): CardModel {
  return {
    key: String(item.id || item.key),
    id: item.id,
    name: item.title || item.name || "",
    kind: item.media_type === "tv" ? "SERIES" : "FILM",
    year: parseInt((item.release_date || item.first_air_date || "2026").slice(0, 4), 10) || 2026,
    rating: item.vote_average || 0,
    posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
    backdropUrl: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : null,
    popularity: item.popularity || 0,
  };
}

/* ---------- My List (localStorage-backed) ---------- */

export interface ListItem {
  id: number;
  section: "lust" | "jax" | "fans";
  slug: string;
  name: string;
  posterUrl: string | null;
  year: number;
  rating: number;
  kind: "FILM" | "SERIES";
  code?: string;
  uploadedAt?: string;
  key?: string;
}

const LS_KEY = "xilust-mylist-v1";

export function readList(): ListItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]") as ListItem[];
  } catch {
    return [];
  }
}

function writeList(l: ListItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(l));
  window.dispatchEvent(new Event("mylist-change"));
}

const ListCtx = createContext<{
  has: (key: string) => boolean;
  toggle: (c: CardModel) => void;
}>({ has: () => false, toggle: () => {} });

export function MyListProvider({ children }: { children: React.ReactNode }) {
  const [keys, setKeys] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      try {
        setKeys(JSON.parse(localStorage.getItem("xilust-mylist-keys") ?? "[]") as string[]);
      } catch {
        setKeys([]);
      }
    };
    sync();
    window.addEventListener("mylist-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mylist-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const has = (key: string) => keys.includes(key);

  const toggle = (c: CardModel) => {
    const current: string[] = (() => {
      try {
        return JSON.parse(localStorage.getItem("xilust-mylist-keys") ?? "[]");
      } catch {
        return [];
      }
    })();
    const list = readList();
    if (current.includes(c.key)) {
      localStorage.setItem(
        "xilust-mylist-keys",
        JSON.stringify(current.filter((k) => k !== c.key)),
      );
      writeList(list.filter((x) => x.key !== c.key));
    } else {
      const item: ListItem = {
        id: c.id ?? 0,
        section: c.section || "lust",
        slug: c.slug || "",
        name: c.name,
        posterUrl: c.posterUrl,
        year: c.year,
        rating: c.rating,
        kind: c.kind,
        code: c.code,
        uploadedAt: c.uploadedAt,
        key: c.key,
      };
      localStorage.setItem("xilust-mylist-keys", JSON.stringify([c.key, ...current]));
      writeList([item, ...list]);
    }
  };

  return <ListCtx.Provider value={{ has, toggle }}>{children}</ListCtx.Provider>;
}

export const useMyList = () => useContext(ListCtx);

export function viewsLabel(pop?: number): string | null {
  if (!pop || pop <= 0) return null;
  if (pop >= 1_000_000) return `${(pop / 1_000_000).toFixed(1)}M`;
  if (pop >= 1_000) return `${Math.round(pop / 1_000)}K`;
  return String(pop);
}

/* ---------- Tile Card with Hover Video Preview & Timeline Scrubber ---------- */

export function TileCard({ item }: { item: CardModel }) {
  if (!item) return null;
  const { has, toggle } = useMyList();
  const saved = has(item.key || String(item.id || ""));
  const [imgError, setImgError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const vpsBase =
    (process.env.NEXT_PUBLIC_THUMBS_CDN && !process.env.NEXT_PUBLIC_THUMBS_CDN.includes("duckdns")
      ? process.env.NEXT_PUBLIC_THUMBS_CDN
      : null) ||
    process.env.NEXT_PUBLIC_CLEANSTREAM_URL ||
    "https://monica-schools-automation-parties.trycloudflare.com";
  const resolveThumb = () => {
    return (
      item.backdropUrl ||
      item.posterUrl ||
      item.fallbackUrl ||
      ((item as any).thumbnail_url
        ? ((item as any).thumbnail_url.startsWith("http")
            ? (item as any).thumbnail_url
            : `${vpsBase}/${(item as any).thumbnail_url.replace(/^\/+/, "")}`)
        : null) ||
      (item as any).cover_url ||
      null
    );
  };
  const [imgSrc, setImgSrc] = useState<string | null>(resolveThumb);

  // Video Preview & Timeline scrubber states
  const [isHovered, setIsHovered] = useState(false);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);

  const previewVideo = item.previewVideoUrl || (item as any).preview_url || null;

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setImgSrc(resolveThumb());
    setImgError(false);
    setImageLoaded(false);
    setRetryCount(0);
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, [item.backdropUrl, item.posterUrl, item.fallbackUrl, (item as any).thumbnail_url, (item as any).cover_url]);

  const fallbackThumb = item.fallbackUrl || (item as any).cover_url || null;

  const handleImgError = () => {
    if (retryCount >= 2) {
      setImgError(true);
      setImageLoaded(true);
      return;
    }

    setRetryCount((c) => c + 1);

    // Fans section: check VPS fans thumb first
    if (item.section === "fans") {
      if (item.slug && imgSrc && !imgSrc.includes(`/thumbs/fans/${item.slug}.webp`)) {
        setImgSrc(`${vpsBase}/thumbs/fans/${item.slug}.webp`);
        return;
      }
      if (fallbackThumb && imgSrc !== fallbackThumb) {
        setImgSrc(fallbackThumb);
        return;
      }
      setImgError(true);
      setImageLoaded(true);
      return;
    }

    // Lust section
    if (item.section === "lust") {
      if (item.slug && imgSrc && !imgSrc.endsWith(`/${item.slug}.webp`)) {
        setImgSrc(`${vpsBase}/${item.slug}.webp`);
        return;
      }
      if (fallbackThumb && imgSrc !== fallbackThumb) {
        setImgSrc(fallbackThumb);
        return;
      }
      setImgError(true);
      setImageLoaded(true);
      return;
    }

    // Other / JAX
    if (fallbackThumb && imgSrc !== fallbackThumb) {
      setImgSrc(fallbackThumb);
    } else {
      setImgError(true);
      setImageLoaded(true);
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (previewVideo) {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = setTimeout(() => {
        setShowVideoPreview(true);
      }, 350);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setShowVideoPreview(false);
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const sec = item.section || "lust";
  const slug = item.slug || String(item.id || "");
  const href = `/title/${sec}/${encodeURIComponent(slug)}`;
  const art = !imgError ? imgSrc : null;

  const isJax = item.section === "jax";
  const primaryStudio = item.studios?.[0] || "";
  const studioLabel = formatStudioLabel(primaryStudio);
  const rawName = item.name || (item as any).title || "";
  const durationLabel = formatVideoDuration(
    item.durationSeconds ?? (item as any).duration_seconds ?? null,
    rawName,
    item.id,
    item.section,
    item.categories,
    item.tags
  );

  const { cleanTitle } = extractCleanTitleAndDate(rawName, item.year, item.section);
  const relativeUploadTime = formatRelativeUploadTime(item.uploadedAt || (item as any).published_at);

  const isFans = item.section === "fans";
  const is4k = Boolean(
    item.categories?.some((c) => typeof c === "string" && c.toLowerCase().includes("4k")) ||
    (typeof rawName === "string" && rawName.toLowerCase().includes("4k"))
  );

  const rawViews = (item as any).views ?? item.views_7d ?? item.popularity ?? 0;
  const formattedViews = rawViews > 0
    ? rawViews >= 1000000
      ? `${(rawViews / 1000000).toFixed(1)}M`
      : rawViews >= 1000
      ? `${(rawViews / 1000).toFixed(1)}K`
      : `${rawViews}`
    : null;

  return (
    <div className="group block shrink-0 rounded-xl text-left">
      <Link
        href={href}
        className="block focusable rounded-2xl transition-transform duration-150 active:scale-[0.98]"
        aria-label={cleanTitle}
        onClick={() => {
          if (typeof window !== "undefined") {
            try {
              sessionStorage.setItem(`xilust_scroll_${sec}`, String(window.scrollY));
              sessionStorage.setItem("xilust_has_history", "1");
              sessionStorage.setItem(
                "xilust_last_feed_url",
                window.location.pathname + window.location.search
              );
              const sp = new URLSearchParams(window.location.search);
              const p = sp.get("page");
              if (p) {
                sessionStorage.setItem(`xilust_page_${sec}`, p);
              }
              const t = sp.get("tab");
              if (t) {
                sessionStorage.setItem(`xilust_tab_${sec}`, t);
              }
            } catch {}
          }
        }}
      >
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017] shadow-[0_10px_30px_rgba(0,0,0,0.65)] transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] will-change-transform group-hover:-translate-y-1.5 group-hover:border-white/30 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.85)]"
        >
          {art ? (
            <>
              {!imageLoaded && !imgError && (
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-slate-900 to-[#0d1017] pointer-events-none transition-opacity duration-300">
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
                </div>
              )}
              <img
                ref={(img) => {
                  if (img && img.complete && img.naturalWidth > 0 && !imageLoaded) {
                    setImageLoaded(true);
                  }
                }}
                src={art}
                alt={cleanTitle}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108 will-change-transform"
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={handleImgError}
                draggable={false}
              />
              {/* Dual-stop vignette scrim to protect bottom text and badges without hiding the 1080p photo */}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#080a0f]/90 via-[#080a0f]/15 via-35% to-transparent pointer-events-none" />

              {/* Live Video Preview on Hover (Desktop) */}
              {showVideoPreview && previewVideo && (
                <video
                  src={previewVideo}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="absolute inset-0 h-full w-full object-cover z-[1] transition-opacity duration-300 pointer-events-none"
                />
              )}
            </>
          ) : (
            <div className="relative h-full w-full">
              <GeneratedArt name={cleanTitle} kind={item.kind} wide />
              {item.code && !isFans && (
                <div className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                  <span className="self-start rounded-md bg-pink-500/80 px-2 py-0.5 text-xs font-black tracking-wider text-white shadow-lg backdrop-blur-md">
                    {item.code}
                  </span>
                  <div className="space-y-1">
                    <p className="line-clamp-2 font-display text-xs sm:text-[13px] font-bold text-white/95 leading-snug">{cleanTitle}</p>
                    {item.actors && item.actors.length > 0 && (
                      <p className="text-[10px] text-pink-300 font-medium">🌸 {item.actors[0]}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive Hover Veil + Play Button with Clean Subtle Scale */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 pointer-events-none z-[2]">
            <span className="flex h-12 w-12 sm:h-13 sm:w-13 scale-85 items-center justify-center rounded-full bg-white text-black shadow-[0_4px_24px_rgba(0,0,0,0.6)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:shadow-[0_0_24px_rgba(255,255,255,0.4)]">
              <Play className="ml-0.5 h-5 w-5 fill-black text-black" />
            </span>
          </div>

          {/* Badge: 4K UHD / 1080p FHD */}
          <span className={`absolute right-1.5 sm:right-2 top-1.5 sm:top-2 flex items-center gap-1 rounded-md px-1.5 sm:px-2 py-0.5 text-[8.5px] sm:text-[9.5px] font-black tracking-wider backdrop-blur-md transition-all z-10 ${
            is4k
              ? "bg-amber-500/85 text-black border border-amber-300/70 shadow-[0_0_12px_rgba(251,191,36,0.5)] font-black"
              : "bg-gradient-to-r from-cyan-950/80 to-blue-950/80 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.35)]"
          }`}>
            {is4k ? "4K UHD" : "1080p FHD"}
          </span>

          {/* Video Duration Badge */}
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-black/85 px-1.5 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-white tracking-wide border border-white/10 shadow-lg backdrop-blur-md z-10 tabular-nums">
            <Clock aria-hidden="true" className="h-2.5 w-2.5 text-cyan-300" />
            <span>{durationLabel}</span>
          </span>

          {/* View Count Badge (Bottom-Left) */}
          {formattedViews && (
            <span className="absolute left-2 bottom-2 inline-flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 text-[9px] sm:text-[9.5px] font-medium text-white/90 border border-white/10 shadow-md backdrop-blur-md z-10 tabular-nums">
              <Eye aria-hidden="true" className="h-2.5 w-2.5 text-zinc-400" />
              <span>{formattedViews}</span>
            </span>
          )}

          {/* JAX Code Badge (Top-Left) */}
          {isJax && item.code && art && !isHovered && (
            <span className="absolute left-2 top-2 rounded bg-pink-600/90 px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-black tracking-wider text-white shadow-md backdrop-blur-md border border-pink-400/30">
              {item.code}
            </span>
          )}

          {/* Colourful Lust Studio Badge (Top-Left) */}
          {!isJax && !isFans && primaryStudio && !isHovered && (
            <span
              title={studioLabel}
              className="absolute left-2 top-2 inline-flex min-h-6 max-w-[65%] min-w-0 items-center gap-1.5 rounded-full border border-violet-200/25 bg-slate-950/70 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wide text-white/95 shadow-[0_3px_12px_rgba(2,6,23,0.45)] backdrop-blur-md"
            >
              <Film aria-hidden="true" className="h-3 w-3 shrink-0 text-fuchsia-300" />
              <span className="min-w-0 truncate">{studioLabel}</span>
            </span>
          )}
        </div>
      </Link>

      {/* Info footer with consistent title height and relative upload time */}
      <div className="mt-2 sm:mt-2.5 flex items-start justify-between gap-1.5 sm:gap-2">
        <Link href={href} className="flex-1 min-w-0">
          <div className={`${isFans || sec === "lust" ? "min-h-0" : "min-h-[2.35rem] sm:min-h-[2.55rem]"} flex items-start`}>
            <p
              title={cleanTitle}
              className="line-clamp-2 font-display text-[13.5px] sm:text-[14.5px] font-bold leading-[1.35] tracking-[-0.01em] text-white/95 transition-colors group-hover:text-cyan-300"
            >
              {cleanTitle}
            </p>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
            {!isFans && item.studios && item.studios.length > 0 && (
              <>
                <span
                  className={`truncate max-w-[120px] sm:max-w-[160px] font-semibold tracking-wide ${
                    isJax ? "text-pink-400 hover:text-pink-300" : "text-sky-400 hover:text-sky-300"
                  }`}
                >
                  {formatStudioLabel(item.studios[0])}
                </span>
                {relativeUploadTime && <span className="text-zinc-600">·</span>}
              </>
            )}
            {relativeUploadTime && <span>{relativeUploadTime}</span>}
          </p>
        </Link>

        {/* My List bookmark button with tactile spring pop */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggle(item);
          }}
          aria-label={saved ? `Remove from my list` : `Add to my list`}
          className="flex h-8 w-8 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 active:scale-90 text-white/70 hover:text-white transition-all mt-0.5 overflow-hidden"
        >
          {saved ? (
            <motion.div
              key="saved"
              initial={{ scale: 0.6, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={SPRING_BOUNCY}
            >
              <Check className="h-3.5 w-3.5 text-cyan-300" />
            </motion.div>
          ) : (
            <motion.div
              key="unsaved"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={SPRING_BOUNCY}
            >
              <Plus className="h-3.5 w-3.5" />
            </motion.div>
          )}
        </button>
      </div>
    </div>
  );
}
