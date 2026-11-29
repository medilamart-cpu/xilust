import { NextRequest, NextResponse } from "next/server";
import { queryItems, getTaxonomies } from "@/lib/catalog-db";
import { PREMIUM_LUST_STUDIOS } from "@/lib/premium-studios";
import { getCatalogThumbnailUrls } from "@/lib/catalog-thumbnail";

export const dynamic = "force-dynamic";
export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const section = (searchParams.get("section") as "lust" | "jax" | "fans") || "lust";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const category = searchParams.get("category") || undefined;
    const studio = searchParams.get("studio") || undefined;
    const actor = searchParams.get("actor") || undefined;
    const tag = searchParams.get("tag") || undefined;
    const code = searchParams.get("code") || undefined;
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")!, 10) : undefined;
    const query = searchParams.get("query") || searchParams.get("q") || undefined;
    const tab = (searchParams.get("tab") as any) || "new";
    const sort = (searchParams.get("sort") as any) || undefined;
    const movies = searchParams.get("movies") === "1";
    const longform = searchParams.get("longform") === "1";
    const subfilter = searchParams.get("subfilter") || undefined;

    const offset = (page - 1) * limit;

    const premium = section === "lust" && searchParams.get("premium") === "1";
    const bypassR2 =
      searchParams.get("refresh") === "1" ||
      req.headers.get("x-bypass-r2") === "1";

    // Fast-path: Check R2 edge cache for standard top feeds & hero carousels
    const isStandardFeed =
      !bypassR2 &&
      !category &&
      !studio &&
      !actor &&
      !tag &&
      !code &&
      !year &&
      !query &&
      !subfilter &&
      !premium &&
      tab !== "random" &&
      page <= 5;

    if (isStandardFeed) {
      let r2Key: string | null = null;
      if (limit === 6 && tab === "new" && page === 1 && !movies && !longform) {
        r2Key = `feeds/${section}_hero.json`;
      } else if (page <= 5) {
        const feedTab = movies ? "movies" : (longform ? "longform" : (tab === "movies" || tab === "longform" ? "new" : tab));
        r2Key = `feeds/${section}_${feedTab}_p${page}.json`;
      }

      if (r2Key) {
        try {
          const r2Url = `https://pub-2e7c05ee5cd1414784641924f34316da.r2.dev/${r2Key}`;
          const r2Res = await fetch(r2Url, { next: { revalidate: 120 }, signal: AbortSignal.timeout(3000) });
          if (r2Res.ok) {
            const data = await r2Res.json();
            if (data && Array.isArray(data.items) && data.items.length > 0) {
              const vpsBase =
                (process.env.NEXT_PUBLIC_THUMBS_CDN && !process.env.NEXT_PUBLIC_THUMBS_CDN.includes("duckdns")
                  ? process.env.NEXT_PUBLIC_THUMBS_CDN
                  : null) ||
                process.env.NEXT_PUBLIC_CLEANSTREAM_URL ||
                "https://monica-schools-automation-parties.trycloudflare.com";
              const formattedItems = data.items.slice(0, limit).map((it: any) => {
                if (it.name && it.posterUrl) return it;
                const { posterUrl, fallbackUrl } = getCatalogThumbnailUrls(it, vpsBase);
                return {
                  key: it.key || `${it.section || section}-${it.id}`,
                  id: it.id,
                  section: it.section || section,
                  slug: it.slug || "",
                  code: it.code || "",
                  uploadedAt: it.uploadedAt || it.published_at || "",
                  name: it.name || it.title || "",
                  kind: it.kind || "FILM",
                  year: it.year || 2026,
                  rating: it.rating || Math.round((((it.views || 0) % 30) / 10 + 7.0) * 10) / 10,
                  popularity: it.popularity || Math.max(it.views || 0, 150),
                  posterUrl: it.posterUrl || posterUrl,
                  backdropUrl: it.backdropUrl || posterUrl,
                  fallbackUrl: it.fallbackUrl || fallbackUrl,
                  previewVideoUrl: it.previewVideoUrl || it.preview_url || null,
                  studios: Array.isArray(it.studios) ? it.studios.filter((s: any) => typeof s === "string" && s.trim()) : [],
                  actors: Array.isArray(it.actors) ? it.actors.filter((a: any) => typeof a === "string" && a.trim()) : [],
                  categories: Array.isArray(it.categories) ? it.categories.filter((c: any) => typeof c === "string" && c.trim()) : [],
                  tags: Array.isArray(it.tags) ? it.tags.filter((t: any) => typeof t === "string" && t.trim()) : [],
                  sourcesCount: it.sourcesCount ?? (Array.isArray(it.video_sources) ? it.video_sources.length : (it.sources_count || 0)),
                  durationSeconds: it.durationSeconds ?? it.duration_seconds ?? null,
                };
              });

              return NextResponse.json({
                ...data,
                total: data.total || 100,
                totalPages: data.totalPages || 5,
                items: formattedItems,
              }, {
                headers: {
                  "Cache-Control": "public, max-age=60, s-maxage=120, stale-while-revalidate=600",
                  "X-Catalog-Source": "r2",
                },
              });
            }
          }
        } catch {
          // Graceful fallback to VPS database
        }
      }
    }

    let items;
    let total;

    if (premium) {
      const studioResults = await Promise.all(
        PREMIUM_LUST_STUDIOS.map((premiumStudio) =>
          queryItems({
            section: "lust",
            studio: premiumStudio,
            limit: 100,
            offset: 0,
            tab: tab === "random" ? "new" : tab,
            sort,
          }),
        ),
      );
      const uniqueItems = new Map<number, (typeof studioResults)[number]["items"][number]>();
      for (const result of studioResults) {
        for (const item of result.items) uniqueItems.set(item.id, item);
      }
      items = Array.from(uniqueItems.values());

      const popularFirst = tab === "top" || tab === "trending" || sort === "popular" || sort === "views";
      if (popularFirst) {
        items.sort((a, b) => b.views - a.views || (b.year || 0) - (a.year || 0) || b.id - a.id);
      } else if (tab === "random") {
        for (let i = items.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [items[i], items[j]] = [items[j], items[i]];
        }
      } else {
        items.sort(
          (a, b) =>
            (b.year || 0) - (a.year || 0) ||
            b.published_at.localeCompare(a.published_at) ||
            b.id - a.id,
        );
      }
      total = items.length;
    } else {
      const result = await queryItems({
        section,
        limit,
        offset,
        category: category && category !== "All" ? category : undefined,
        studio,
        actor,
        tag,
        code,
        year,
        query,
        tab,
        sort,
        movies,
        longform,
        subfilter,
      });
      items = result.items;
      total = result.total;

      // Resilience Fallback: If live query yielded 0 items and no specific query/code was requested,
      // fall back to R2 cached feed so visitors never see a blank feed when the remote database is unreachable.
      if (items.length === 0 && !query && !code && page <= 5) {
        try {
          const feedTab = movies ? "movies" : (longform ? "longform" : (tab === "movies" || tab === "longform" ? "new" : tab));
          const r2FallbackUrl = `https://pub-2e7c05ee5cd1414784641924f34316da.r2.dev/feeds/${section}_${feedTab}_p${page}.json`;
          const r2Res = await fetch(r2FallbackUrl, { signal: AbortSignal.timeout(3000) });
          if (r2Res.ok) {
            const data = await r2Res.json();
            if (data && Array.isArray(data.items) && data.items.length > 0) {
              const vpsBase =
                (process.env.NEXT_PUBLIC_THUMBS_CDN && !process.env.NEXT_PUBLIC_THUMBS_CDN.includes("duckdns")
                  ? process.env.NEXT_PUBLIC_THUMBS_CDN
                  : null) ||
                process.env.NEXT_PUBLIC_CLEANSTREAM_URL ||
                "https://monica-schools-automation-parties.trycloudflare.com";
              const formattedItems = data.items.slice(0, limit).map((it: any) => {
                if (it.name && it.posterUrl) return it;
                const { posterUrl, fallbackUrl } = getCatalogThumbnailUrls(it, vpsBase);
                return {
                  key: it.key || `${it.section || section}-${it.id}`,
                  id: it.id,
                  section: it.section || section,
                  slug: it.slug || "",
                  code: it.code || "",
                  uploadedAt: it.uploadedAt || it.published_at || "",
                  name: it.name || it.title || "",
                  kind: it.kind || "FILM",
                  year: it.year || 2026,
                  rating: it.rating || Math.round((((it.views || 0) % 30) / 10 + 7.0) * 10) / 10,
                  popularity: it.popularity || Math.max(it.views || 0, 150),
                  posterUrl: it.posterUrl || posterUrl,
                  backdropUrl: it.backdropUrl || posterUrl,
                  fallbackUrl: it.fallbackUrl || fallbackUrl,
                  previewVideoUrl: it.previewVideoUrl || it.preview_url || null,
                  studios: Array.isArray(it.studios) ? it.studios.filter((s: any) => typeof s === "string" && s.trim()) : [],
                  actors: Array.isArray(it.actors) ? it.actors.filter((a: any) => typeof a === "string" && a.trim()) : [],
                  categories: Array.isArray(it.categories) ? it.categories.filter((c: any) => typeof c === "string" && c.trim()) : [],
                  tags: Array.isArray(it.tags) ? it.tags.filter((t: any) => typeof t === "string" && t.trim()) : [],
                  sourcesCount: it.sourcesCount ?? (Array.isArray(it.video_sources) ? it.video_sources.length : (it.sources_count || 0)),
                  durationSeconds: it.durationSeconds ?? it.duration_seconds ?? null,
                };
              });
              return NextResponse.json({
                ...data,
                total: data.total || 100,
                totalPages: data.totalPages || 5,
                items: formattedItems,
              }, {
                headers: {
                  "Cache-Control": "public, max-age=60, s-maxage=120, stale-while-revalidate=600",
                  "X-Catalog-Source": "r2-fallback",
                },
              });
            }
          }
        } catch {}
      }
    }

    // Map to CardModel format
    const vpsBase =
      (process.env.NEXT_PUBLIC_THUMBS_CDN && !process.env.NEXT_PUBLIC_THUMBS_CDN.includes("duckdns")
        ? process.env.NEXT_PUBLIC_THUMBS_CDN
        : null) ||
      process.env.NEXT_PUBLIC_CLEANSTREAM_URL ||
      "https://monica-schools-automation-parties.trycloudflare.com";

    const cards = items.map((item) => {
      const { posterUrl, fallbackUrl } = getCatalogThumbnailUrls(item, vpsBase);
      const backdropUrl = posterUrl;

      let previewVideoUrl: string | null = (item as any).preview_url || null;
      if (Array.isArray(item.video_sources)) {
        const mp4 = item.video_sources.find(
          (s: any) => s.url && (s.url.endsWith(".mp4") || s.url.includes("mediabook") || s.url.includes("trailer") || s.url.includes("preview"))
        );
        if (mp4) previewVideoUrl = mp4.url;
      }

      return {
        key: `${item.section}-${item.id}`,
        id: item.id,
        section: item.section,
        slug: item.slug,
        code: item.code,
        uploadedAt: item.published_at,
        name: item.title,
        kind: "FILM" as const,
        year: item.year || 2026,
        rating: Math.round(((item.views % 30) / 10 + 7.0) * 10) / 10,
        popularity: Math.max(item.views, 150),
        posterUrl,
        backdropUrl,
        fallbackUrl,
        previewVideoUrl,
        studios: Array.isArray(item.studios) ? item.studios.filter((s): s is string => typeof s === "string" && Boolean(s.trim())) : [],
        actors: Array.isArray(item.actors) ? item.actors.filter((a): a is string => typeof a === "string" && Boolean(a.trim())) : [],
        categories: Array.isArray(item.categories) ? item.categories.filter((c): c is string => typeof c === "string" && Boolean(c.trim())) : [],
        tags: Array.isArray(item.tags) ? item.tags.filter((t): t is string => typeof t === "string" && Boolean(t.trim())) : [],
        sourcesCount: item.video_sources.length,
        durationSeconds: item.duration_seconds ?? null,
      };
    });

    const isCacheable = !query && !code && tab !== "random";
    const cacheControl = isCacheable
      ? "public, max-age=60, s-maxage=120, stale-while-revalidate=600"
      : "no-store";

    return NextResponse.json(
      {
        section,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        items: cards,
      },
      {
        headers: {
          "Cache-Control": cacheControl,
        },
      }
    );
  } catch (error: any) {
    console.error("API /api/catalog error:", error);
    return NextResponse.json({ error: error.message || "Failed to load catalog" }, { status: 500 });
  }
}
