import "server-only";
import { instagramGraphPhoto } from "./instagram";
import { fetchPublic } from "./siteinfo";
import type { Platform } from "./types";

// Instagram profile photos live on Meta's CDN under a "-19/" path (posts use other paths).
const IG_PROFILE_PIC = /^https:\/\/[a-z0-9.-]+\.(?:cdninstagram\.com|fbcdn\.net)\/.+-19\//;
const MAX_BYTES = 2_000_000;

export type AvatarImage = { bytes: ArrayBuffer; type: string; small: boolean };

// SVG is refused everywhere: it can carry scripts, and it would be served from our own domain.
const usableImage = (type: string) => type.startsWith("image/") && !type.includes("svg");

/**
 * Instagram's API needs a login, but public profile pages still expose the profile photo
 * (100×100) in their link-preview tag. The URL is signed and expires, so callers should
 * cache the image bytes rather than the URL.
 */
async function instagramPhotoUrl(handle: string): Promise<string | null> {
  try {
    const res = await fetch(`https://www.instagram.com/${handle}/`, {
      headers: { "User-Agent": "facebookexternalhit/1.1", "Accept-Language": "en" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const match = (await res.text()).match(/<meta property="og:image" content="([^"]+)"/);
    const url = match?.[1].replaceAll("&amp;", "&");
    return url && IG_PROFILE_PIC.test(url) ? url : null;
  } catch {
    return null;
  }
}

/** Logo for a website listing: GitHub owner avatars, otherwise the site's own icon via Google's favicon service. */
function websiteLogoUrl(key: string): string {
  const [host, ...path] = key.split("/");
  if (host === "github.com" && path[0]) return `https://github.com/${encodeURIComponent(path[0])}.png?size=128`;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
}

/** Icon <link> tags from a page's HTML, best first: apple-touch-icon, then the largest declared size. */
function iconLinks(html: string, base: URL): URL[] {
  const found: { url: URL; score: number }[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1].toLowerCase() ?? "";
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (!href || !/(^|\s)(apple-touch-icon|icon)(\s|$)/.test(rel)) continue;
    if (/\.svg(\?|#|$)/i.test(href) || /image\/svg/i.test(tag)) continue;
    const size = Number(tag.match(/\bsizes=["'](\d+)x\d+/i)?.[1] ?? 0);
    try {
      found.push({
        url: new URL(href.replaceAll("&amp;", "&"), base),
        score: (rel.includes("apple") ? 1000 : 0) + size,
      });
    } catch {
      // Malformed href; skip it.
    }
  }
  return found.sort((a, b) => b.score - a.score).map((f) => f.url);
}

/**
 * The site's own icon, for sites the favicon services don't know yet (new domains, or SVG-only favicons).
 * Every URL here comes from a user-supplied site, so each request goes through the private-address guard.
 */
async function siteIcon(host: string): Promise<AvatarImage | null> {
  const home = new URL(`https://${host}/`);
  const candidates: URL[] = [];
  try {
    const page = await fetchPublic(home, { "User-Agent": "Mozilla/5.0 (compatible; claimfame-preview/1.0)" });
    if (page?.ok && (page.headers.get("content-type") ?? "").includes("html")) {
      candidates.push(...iconLinks((await page.text()).slice(0, 200_000), page.finalUrl));
    }
  } catch {
    // Unreachable homepage; still try the conventional paths below.
  }
  candidates.push(new URL("/apple-touch-icon.png", home), new URL("/favicon.ico", home));

  for (const url of candidates.slice(0, 5)) {
    try {
      const res = await fetchPublic(url);
      const type = res?.headers.get("content-type") ?? "";
      if (!res?.ok || !usableImage(type)) continue;
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength > 0 && bytes.byteLength <= MAX_BYTES) return { bytes, type, small: true };
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

/** Fetch a listing's current photo or logo, or null if there isn't one we can get. */
export async function fetchAvatar(platform: Platform, handle: string): Promise<AvatarImage | null> {
  const src =
    platform === "instagram"
      ? // The official API works from our servers; the page scrape only works from home connections (local dev).
        ((await instagramGraphPhoto(handle)) ?? (await instagramPhotoUrl(handle)))
      : platform === "website"
        ? websiteLogoUrl(handle)
        : `https://unavatar.io/${platform}/${encodeURIComponent(handle)}?fallback=false`;
  const found = src ? await fetchImage(src, platform === "instagram" || platform === "website") : null;
  if (found || platform !== "website") return found;
  // Google doesn't know this site's icon (often an SVG-only favicon): read it from the site itself.
  return siteIcon(handle.split("/")[0]);
}

async function fetchImage(src: string, small: boolean): Promise<AvatarImage | null> {
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !usableImage(type)) return null;
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) return null;
    // Instagram photos and site icons are small (100–128px); the share card shows them smaller.
    return { bytes, type, small };
  } catch {
    return null;
  }
}
