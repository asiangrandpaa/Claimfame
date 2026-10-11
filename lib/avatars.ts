import "server-only";
import type { Platform } from "./types";

// Instagram profile photos live on Meta's CDN under a "-19/" path (posts use other paths).
const IG_PROFILE_PIC = /^https:\/\/[a-z0-9.-]+\.(?:cdninstagram\.com|fbcdn\.net)\/.+-19\//;
const MAX_BYTES = 2_000_000;

export type AvatarImage = { bytes: ArrayBuffer; type: string; small: boolean };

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

/** Fetch a listing's current photo or logo, or null if there isn't one we can get. */
export async function fetchAvatar(platform: Platform, handle: string): Promise<AvatarImage | null> {
  const src =
    platform === "instagram"
      ? await instagramPhotoUrl(handle)
      : platform === "website"
        ? websiteLogoUrl(handle)
        : `https://unavatar.io/${platform}/${encodeURIComponent(handle)}?fallback=false`;
  if (!src) return null;
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/") || type.includes("svg")) return null;
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) return null;
    // Instagram photos and site icons are small (100–128px); the share card shows them smaller.
    return { bytes, type, small: platform === "instagram" || platform === "website" };
  } catch {
    return null;
  }
}
