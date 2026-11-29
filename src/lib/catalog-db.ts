export interface CatalogItem {
  id: number;
  section: "lust" | "jax" | "fans";
  slug: string;
  title: string;
  code: string;
  year: number | null;
  views: number;
  views_30d?: number;
  views_7d?: number;
  likes_total?: number;
  likes_30d?: number;
  trending_score?: number;
  cover_url: string;
  thumbnail_url: string;
  studios: string[];
  actors: string[];
  categories: string[];
  tags: string[];
  video_sources: Array<{
    label?: string;
    host?: string;
    url?: string;
    embed_url?: string;
    gateway_url?: string;
  }>;
  preview_url?: string | null;
  published_at: string;
  duration_seconds?: number | null;
}

export interface TaxonomyItem {
  id: number;
  section: "lust" | "jax" | "fans";
  type: "actor" | "studio" | "category" | "tag";
  name: string;
  slug: string;
  count: number;
}

const CATALOG_API_URL =
  process.env.CATALOG_API_URL || "https://supervisor-demonstrated-rhythm-ignored.trycloudflare.com";

let dbInstance: any = null;
let localDbChecked = false;

function getLocalDb() {
  if (
    typeof process === "undefined" ||
    process.env.NEXT_RUNTIME === "edge" ||
    process.env.CF_PAGES === "1" ||
    Boolean(process.env.CLOUDFLARE_PAGES) ||
    typeof (globalThis as any).WebSocketPair !== "undefined" ||
    typeof (globalThis as any).EdgeRuntime !== "undefined"
  ) {
    return null;
  }
  if (localDbChecked) return dbInstance;
  localDbChecked = true;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("path");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("fs");
    const proc = typeof process !== "undefined" ? (process as any) : null;
    const cwd = typeof proc?.["cwd"] === "function" ? proc["cwd"]() : "";
    const dbPath = path.resolve(cwd, "catalog.db");
    if (fs.existsSync(dbPath)) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { DatabaseSync } = require("node:sqlite");
      dbInstance = new DatabaseSync(dbPath, { readOnly: true });
      console.log("✅ [catalog-db] Connected to local catalog.db successfully!");
    } else {
      console.warn("⚠️ [catalog-db] catalog.db not found at:", dbPath);
    }
  } catch (err) {
    console.error("❌ [catalog-db] getLocalDb failed:", err);
    dbInstance = null;
  }
  return dbInstance;
}

export function parseItem(row: any): CatalogItem {
  const durationSeconds = Number(row.duration_seconds);
  const parseArray = (val: any): string[] => {
    if (!val) return [];
    let arr = val;
    if (typeof val === "string") {
      try {
        arr = JSON.parse(val);
      } catch {
        return [];
      }
    }
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string" && Boolean(x.trim())) : [];
  };

  return {
    id: row.id,
    section: row.section,
    slug: row.slug || "",
    title: row.title || "",
    code: row.code || "",
    year: row.year ?? null,
    views: row.views || 0,
    views_30d: row.views_30d || 0,
    views_7d: row.views_7d || 0,
    likes_total: row.likes_total || 0,
    likes_30d: row.likes_30d || 0,
    trending_score: row.trending_score || 0,
    cover_url: row.cover_url || "",
    thumbnail_url: row.thumbnail_url || "",
    studios: parseArray(row.studios),
    actors: parseArray(row.actors),
    categories: parseArray(row.categories),
    tags: parseArray(row.tags),
    video_sources: typeof row.video_sources === "string" ? (() => {
      try { return JSON.parse(row.video_sources) || []; } catch { return []; }
    })() : (row.video_sources || []),
    preview_url: row.preview_url || null,
    published_at: row.published_at || "",
    duration_seconds: Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : null,
  };
}

export async function queryItems(options: {
  section?: "lust" | "jax" | "fans";
  limit?: number;
  offset?: number;
  category?: string;
  studio?: string;
  actor?: string;
  tag?: string;
  code?: string;
  year?: number;
  query?: string;
  tab?: "trending" | "featured" | "top" | "new" | "random";
  sort?: "trending" | "featured" | "newest" | "popular" | "views";
  movies?: boolean;
  longform?: boolean;
  subfilter?: string;
}): Promise<{ items: CatalogItem[]; total: number }> {
  const db = getLocalDb();

  // If local SQLite is available, query locally
  if (db) {
    const limit = Math.min(Math.max(options.limit || 24, 1), 100);
    const offset = Math.max(options.offset || 0, 0);

    const whereParts: string[] = ["slug != 'live'"];
    const params: any[] = [];

    if (options.section) {
      whereParts.push("section = ?");
      params.push(options.section);
    }

    if (options.year) {
      whereParts.push("year = ?");
      params.push(options.year);
    }

    if (options.category && options.category !== "All") {
      if (options.category.toLowerCase() === "decnsoredsubbed") {
        whereParts.push("(EXISTS (SELECT 1 FROM json_each(items.categories) AS taxonomy WHERE LOWER(taxonomy.value) = 'decnsoredsubbed') OR items.thumbnail_url LIKE '%/roshy/%')");
      } else {
        whereParts.push("EXISTS (SELECT 1 FROM json_each(items.categories) AS taxonomy WHERE LOWER(taxonomy.value) = LOWER(?))");
        params.push(options.category);
      }
    }

    if (options.studio) {
      whereParts.push("(EXISTS (SELECT 1 FROM json_each(items.studios) AS taxonomy WHERE LOWER(taxonomy.value) = LOWER(?) OR LOWER(REPLACE(taxonomy.value, ' ', '')) = LOWER(REPLACE(?, ' ', ''))))");
      params.push(options.studio, options.studio);
    }

    if (options.actor) {
      whereParts.push("(EXISTS (SELECT 1 FROM json_each(items.actors) AS taxonomy WHERE LOWER(taxonomy.value) = LOWER(?) OR LOWER(REPLACE(taxonomy.value, ' ', '')) = LOWER(REPLACE(?, ' ', ''))))");
      params.push(options.actor, options.actor);
    }

    if (options.tag) {
      whereParts.push("EXISTS (SELECT 1 FROM json_each(items.tags) AS taxonomy WHERE taxonomy.value = ?)");
      params.push(options.tag);
    }

    if (options.code) {
      whereParts.push("UPPER(code) = UPPER(?)");
      params.push(options.code.trim());
    }

    if (options.movies) {
      whereParts.push("(section = 'jax' OR title LIKE '%movie%' OR title LIKE '%feature%' OR categories LIKE '%Movie%' OR categories LIKE '%Feature%')");
    }

    if (options.longform) {
      whereParts.push("(section = 'jax' OR categories LIKE '%compilation%' OR tags LIKE '%compilation%' OR title LIKE '%compilation%' OR title LIKE '%best of%' OR title LIKE '%full length%' OR title LIKE '%full movie%' OR title LIKE '%feature film%' OR title LIKE '% 1 hr%' OR title LIKE '% 2 hr%' OR title LIKE '% 1 hour%' OR title LIKE '% 2 hour%' OR title LIKE '% 60 min%' OR title LIKE '% 70 min%' OR title LIKE '% 80 min%' OR title LIKE '% 90 min%' OR title LIKE '% 100 min%' OR title LIKE '% 120 min%')");
    }

    if (options.subfilter) {
      const sf = options.subfilter.toLowerCase();
      if (sf === "4k") {
        whereParts.push("(categories LIKE '%4K%' OR title LIKE '%4K%')");
      } else if (sf === "subbed") {
        whereParts.push("(categories LIKE '%subbed%' OR tags LIKE '%sub%' OR categories LIKE '%subtitle%')");
      } else if (sf === "uncensored") {
        whereParts.push("(tags LIKE '%uncensored%' OR categories LIKE '%uncen%' OR categories LIKE '%fc2%')");
      }
    }

    if (options.query) {
      const q = options.query.trim();
      if (q) {
        whereParts.push("(title LIKE ? OR code LIKE ? OR actors LIKE ? OR studios LIKE ? OR categories LIKE ? OR tags LIKE ?)");
        params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
      }
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

    let orderBy = "ORDER BY COALESCE(year, 0) DESC, COALESCE(published_at, '') DESC, id DESC";
    if (options.tab === "featured" || options.sort === "featured") {
      orderBy = "ORDER BY COALESCE(views, 0) DESC, COALESCE(year, 0) DESC, id DESC";
    } else if (options.tab === "trending" || options.sort === "trending") {
      orderBy = "ORDER BY (CASE WHEN year >= 2026 THEN 1000000 ELSE 0 END) + COALESCE(views, 0) DESC, id DESC";
    } else if (options.tab === "top" || options.sort === "popular" || options.sort === "views") {
      orderBy = "ORDER BY COALESCE(views, 0) DESC, COALESCE(year, 0) DESC, id DESC";
    } else if (options.tab === "new" || options.sort === "newest") {
      orderBy = "ORDER BY COALESCE(year, 0) DESC, COALESCE(published_at, '') DESC, id DESC";
    } else if (options.tab === "random") {
      orderBy = "ORDER BY RANDOM()";
    }

    const countSql = `SELECT count(*) as total FROM items ${whereClause}`;
    const countRow: any = db.prepare(countSql).get(...params);
    const total = countRow?.total || 0;

    const dataSql = `SELECT * FROM items ${whereClause} ${orderBy} LIMIT ? OFFSET ?`;
    const rows = db.prepare(dataSql).all(...params, limit, offset);

    return {
      items: rows.map(parseItem),
      total,
    };
  }

  // Fallback to remote Catalog API
  try {
    const params = new URLSearchParams();
    if (options.section) params.set("section", options.section);
    if (options.limit) params.set("limit", options.limit.toString());
    if (options.offset) params.set("offset", options.offset.toString());
    if (options.category && options.category !== "All") params.set("category", options.category);
    if (options.studio) params.set("studio", options.studio);
    if (options.actor) params.set("actor", options.actor);
    if (options.tag) params.set("tag", options.tag);
    if (options.code) params.set("code", options.code);
    if (options.movies) params.set("movies", "1");
    if (options.longform) params.set("longform", "1");
    if (options.subfilter) params.set("subfilter", options.subfilter);
    if (options.query) params.set("search", options.query);
    if (options.tab) params.set("tab", options.tab);
    if (options.sort) params.set("sort", options.sort);

    const isCacheable = !options.query && !options.code && options.tab !== "random";
    const res = await fetch(`${CATALOG_API_URL}/api/catalog?${params.toString()}`, {
      next: isCacheable ? { revalidate: 60 } : undefined,
      cache: isCacheable ? undefined : "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      console.warn(`Catalog API responded with ${res.status}`);
      return { items: [], total: 0 };
    }
    const data = await res.json();
    return {
      items: (data.items || []).map(parseItem),
      total: data.total || 0,
    };
  } catch (err) {
    console.error("Failed to fetch from remote catalog API:", err);
    return {
      items: [],
      total: 0,
    };
  }
}

export async function getItemBySlug(section: "lust" | "jax" | "fans", slug: string): Promise<CatalogItem | null> {
  const db = getLocalDb();

  if (db) {
    let row: any = db.prepare("SELECT * FROM items WHERE section = ? AND slug = ? LIMIT 1").get(section, slug);

    if (!row) {
      const cleanSlug = slug.replace(/\.*$/, "").replace(/-+$/, "").trim();
      row = db.prepare("SELECT * FROM items WHERE section = ? AND slug = ? LIMIT 1").get(section, cleanSlug);

      if (!row) {
        row = db.prepare("SELECT * FROM items WHERE section = ? AND slug LIKE ? LIMIT 1").get(section, `${cleanSlug}%`);
      }

      if (!row && /^\d+$/.test(slug)) {
        row = db.prepare("SELECT * FROM items WHERE section = ? AND id = ? LIMIT 1").get(section, parseInt(slug, 10));
      }

      if (!row && section === "jax") {
        row = db.prepare("SELECT * FROM items WHERE section = 'jax' AND code = ? LIMIT 1").get(slug.toUpperCase());
      }
    }

    return row ? parseItem(row) : null;
  }

  // Remote Catalog API
  try {
    const res = await fetch(
      `${CATALOG_API_URL}/api/title?section=${encodeURIComponent(section)}&slug=${encodeURIComponent(slug)}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) }
    );
    if (res.ok) {
      const data = await res.json();
      return parseItem(data);
    }
  } catch (err) {
    console.error("Failed to fetch title from remote catalog API:", err);
  }

  // Fallback: search R2 pre-baked feeds if remote API is down
  try {
    const tabs = ["new", "trending", "top"];
    for (const tab of tabs) {
      for (let p = 1; p <= 3; p++) {
        const r2Url = `https://pub-2e7c05ee5cd1414784641924f34316da.r2.dev/feeds/${section}_${tab}_p${p}.json`;
        const r2Res = await fetch(r2Url, { signal: AbortSignal.timeout(2000) });
        if (r2Res.ok) {
          const feedData = await r2Res.json();
          const found = (feedData.items || []).find(
            (it: any) =>
              it.slug === slug ||
              String(it.id) === slug ||
              (it.code && it.code.toUpperCase() === slug.toUpperCase())
          );
          if (found) {
            return parseItem(found);
          }
        }
      }
    }
  } catch {}

  return null;
}

export async function getTaxonomies(
  section: "lust" | "jax" | "fans",
  type: "actor" | "studio" | "category" | "tag",
  limit: number = 40,
  search: string = "",
  sort: "count" | "name" | "recent" = "count"
): Promise<TaxonomyItem[]> {
  const db = getLocalDb();

  const orderBy =
    sort === "name"
      ? "ORDER BY name COLLATE NOCASE ASC"
      : sort === "recent"
        ? "ORDER BY id DESC"
        : "ORDER BY count DESC, name ASC";

  if (db) {
    try {
      const qClean = search.trim().toLowerCase().replace(/[\s-]/g, "");
      const sql = `
        SELECT id, section, type, name, slug, count
        FROM taxonomies
        WHERE section = ? AND type = ? AND (? = '' OR LOWER(REPLACE(REPLACE(name, ' ', ''), '-', '')) LIKE '%' || ? || '%' OR LOWER(REPLACE(slug, '-', '')) LIKE '%' || ? || '%')
        ${orderBy}
        LIMIT ?
      `;
      const rows = db.prepare(sql).all(section, type, search.trim(), qClean, qClean, Math.min(Math.max(limit, 1), 500));
      return rows as unknown as TaxonomyItem[];
    } catch (err) {
      console.error("Taxonomy query error:", err);
      return [];
    }
  }

  // Remote Catalog API
  try {
    const res = await fetch(
      `${CATALOG_API_URL}/api/taxonomies?section=${encodeURIComponent(section)}&type=${encodeURIComponent(type)}&limit=${Math.min(Math.max(limit, 1), 500)}&q=${encodeURIComponent(search.trim())}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) {
      console.warn(`Taxonomy API responded with ${res.status}`);
      return [];
    }
    const data = await res.json();
    const items = (data.items || []).map((item: any, idx: number) => ({
      id: idx + 1,
      section,
      type,
      name: item.name,
      slug: item.slug,
      count: item.count,
    }));
    if (sort === "name") {
      items.sort((a: any, b: any) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    } else if (sort === "recent") {
      items.sort((a: any, b: any) => (b.id || 0) - (a.id || 0));
    } else {
      items.sort((a: any, b: any) => (b.count || 0) - (a.count || 0));
    }
    return items;
  } catch (err) {
    console.error("Failed to fetch taxonomies from remote catalog API:", err);
    return [];
  }
}
