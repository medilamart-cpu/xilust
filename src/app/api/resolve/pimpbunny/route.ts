import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

const FALLBACK_CLEANSTREAM_URL = "https://monica-schools-automation-parties.trycloudflare.com";

function getResolverBaseUrl(): string {
  const cleanstreamEnv = process.env.CLEANSTREAM_URL || process.env.NEXT_PUBLIC_CLEANSTREAM_URL || "";
  if (cleanstreamEnv && !cleanstreamEnv.includes("rick-use-previously-explicitly")) {
    return cleanstreamEnv.replace(/\/+$/, "");
  }
  const catalogEnv = process.env.CATALOG_API_URL || "";
  if (catalogEnv && !catalogEnv.includes("supervisor-demonstrated-rhythm-ignored")) {
    return catalogEnv.replace(/\/+$/, "");
  }
  return FALLBACK_CLEANSTREAM_URL;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get("url") || "";
  const slug = searchParams.get("slug") || "";

  if (!targetUrl && !slug) {
    return NextResponse.json({ error: "Missing url or slug parameter" }, { status: 400 });
  }

  try {
    const resolverUrl = new URL("/api/resolve_pb", getResolverBaseUrl());
    if (slug) resolverUrl.searchParams.set("slug", slug);
    if (targetUrl) resolverUrl.searchParams.set("url", targetUrl);

    const res = await fetch(resolverUrl.toString(), {
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15000),
    });

    let data: any = null;
    try {
      data = await res.json();
    } catch {
      const text = await res.text();
      data = { error: text || `Resolver returned status ${res.status}` };
    }

    if (!res.ok) {
      return NextResponse.json(data, {
        status: res.status,
        headers: { "Cache-Control": "no-cache" }
      });
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to resolve stream" },
      { status: 500 }
    );
  }
}
