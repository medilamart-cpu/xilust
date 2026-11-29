type CatalogThumbnailInput = {
  section: "lust" | "jax" | "fans";
  slug?: string;
  thumbnail_url?: string | null;
  cover_url?: string | null;
};

export function getCatalogThumbnailUrls(item: CatalogThumbnailInput, baseUrl: string) {
  const fallbackBase =
    typeof process !== "undefined" && process.env?.NEXT_PUBLIC_CLEANSTREAM_URL
      ? process.env.NEXT_PUBLIC_CLEANSTREAM_URL
      : "https://monica-schools-automation-parties.trycloudflare.com";

  const effectiveBase = (baseUrl && !baseUrl.includes("duckdns"))
    ? baseUrl.replace(/\/+$/, "")
    : fallbackBase.replace(/\/+$/, "");

  const rawThumbnail = item.thumbnail_url?.trim() ?? "";
  const rawPath = rawThumbnail.replace(/^\/+/, "");
  const coverUrl = item.cover_url?.trim() || null;

  // 1. Direct remote HTTP/HTTPS thumbnail (e.g. xmoviescdn.online or direct studio CDN)
  if (/^https?:\/\//i.test(rawThumbnail)) {
    return {
      posterUrl: rawThumbnail,
      fallbackUrl: coverUrl && coverUrl !== rawThumbnail ? coverUrl : null,
    };
  }

  if (item.section === "lust") {
    // Upgraded Porndish master thumbnail (675x425 HD)
    if (rawPath.includes("porndish")) {
      const cleanSubPath = rawPath.startsWith("thumbs/") ? rawPath.slice(7) : rawPath;
      const hqUrl = `${effectiveBase}/thumbs/${cleanSubPath}`;
      const flatFallback = item.slug ? `${effectiveBase}/${item.slug}.webp` : coverUrl;
      return {
        posterUrl: hqUrl,
        fallbackUrl: flatFallback && flatFallback !== hqUrl ? flatFallback : coverUrl,
      };
    }

    // Standard XMovies catalog thumbnail: check relative thumbs path or slug webp
    const catalogPath = rawPath
      ? rawPath.startsWith("thumbs/")
        ? `${effectiveBase}/${rawPath}`
        : `${effectiveBase}/thumbs/${rawPath}`
      : item.slug
        ? `${effectiveBase}/${item.slug}.webp`
        : null;

    return {
      posterUrl: catalogPath || coverUrl,
      fallbackUrl: coverUrl && coverUrl !== catalogPath ? coverUrl : (item.slug ? `${effectiveBase}/${item.slug}.webp` : null),
    };
  }

  // Jax and Fans sections
  const catalogPath = rawPath
    ? /^https?:\/\//i.test(rawPath)
      ? rawPath
      : rawPath.startsWith("thumbs/")
        ? `${effectiveBase}/${rawPath}`
        : `${effectiveBase}/thumbs/${rawPath}`
    : "";

  return {
    posterUrl: catalogPath || coverUrl,
    fallbackUrl: coverUrl && coverUrl !== catalogPath ? coverUrl : null,
  };
}
