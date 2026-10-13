import "server-only";
import sharp from "sharp";
import { instagramGraphPhoto } from "./instagram";
import { fetchPublic } from "./siteinfo";
import type { Platform } from "./types";

// Instagram profile photos live on Meta's CDN under a "-19/" path (posts use other paths).
const IG_PROFILE_PIC = /^https:\/\/[a-z0-9.-]+\.(?:cdninstagram\.com|fbcdn\.net)\/.+-19\//;
const MAX_BYTES = 2_000_000;

export type AvatarImage = { bytes: ArrayBuffer; type: string; small: boolean };

// SVG is never served as-is (it can carry scripts and would come from our own domain); it's rasterized to PNG.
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
    // SVG icons are allowed but tried last; firstImage turns them into PNG (see rasterize).
    const svg = /\.svg(\?|#|$)/i.test(href) || /image\/svg/i.test(tag);
    const size = Number(tag.match(/\bsizes=["'](\d+)x\d+/i)?.[1] ?? 0);
    try {
      found.push({
        url: new URL(href.replaceAll("&amp;", "&"), base),
        score: svg ? -1 : (rel.includes("apple") ? 1000 : 0) + size,
      });
    } catch {
      // Malformed href; skip it.
    }
  }
  return found.sort((a, b) => b.score - a.score).map((f) => f.url);
}

/** Width of a PNG from its header, or null for other formats (those are accepted as they are). */
function pngWidth(bytes: ArrayBuffer): number | null {
  const b = new Uint8Array(bytes);
  const isPng = b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  return isPng ? new DataView(bytes).getUint32(16) : null;
}

/**
 * The icon a site declares for itself (<link rel="apple-touch-icon"> / "icon", then /apple-touch-icon.png).
 * Checked before Google's favicon service, which often serves a stale or default favicon.ico (e.g. a
 * framework's placeholder) instead of the brand's real icon. Tiny PNGs are skipped so a sharper
 * source can win. Every URL comes from a user-supplied site, so each request goes through the
 * private-address guard.
 */
async function declaredIcon(host: string): Promise<AvatarImage | null> {
  const home = new URL(`https://${host}/`);
  const candidates: URL[] = [];
  try {
    const page = await fetchPublic(home, { "User-Agent": "Mozilla/5.0 (compatible; claimfame-preview/1.0)" });
    if (page?.ok && (page.headers.get("content-type") ?? "").includes("html")) {
      candidates.push(...iconLinks((await page.text()).slice(0, 200_000), page.finalUrl));
    }
  } catch {
    // Unreachable homepage; still try the conventional path below.
  }
  candidates.push(new URL("/apple-touch-icon.png", home));
  return firstImage(candidates.slice(0, 5), 64);
}

/**
 * An SVG icon drawn to a plain PNG on a white tile, so it can be served from our domain without any
 * of the SVG's scripts or links (the PNG is just pixels). Null if it can't be rendered.
 */
async function rasterize(bytes: ArrayBuffer): Promise<AvatarImage | null> {
  try {
    // SVG favicons are often a single dark shape meant for a light browser tab, invisible on our dark
    // board, so draw them on a white tile with some padding, like an app icon.
    const white = { r: 255, g: 255, b: 255, alpha: 1 };
    const out = await sharp(Buffer.from(bytes), { density: 300 })
      .resize(200, 200, { fit: "contain", background: white })
      .extend({ top: 28, bottom: 28, left: 28, right: 28, background: white })
      .flatten({ background: white })
      .png()
      .toBuffer();
    return {
      bytes: out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength) as ArrayBuffer,
      type: "image/png",
      small: true,
    };
  } catch {
    return null;
  }
}

async function firstImage(urls: URL[], minWidth = 0): Promise<AvatarImage | null> {
  for (const url of urls) {
    try {
      const res = await fetchPublic(url);
      const type = res?.headers.get("content-type") ?? "";
      const svg = type.includes("svg");
      if (!res?.ok || (!svg && !usableImage(type))) continue;
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) continue;
      if (svg) {
        const png = await rasterize(bytes);
        if (png) return png;
        continue;
      }
      if ((pngWidth(bytes) ?? minWidth) < minWidth) continue;
      return { bytes, type, small: true };
    } catch {
      // Try the next one.
    }
  }
  return null;
}

const MAX_SIDE = 320;

/**
 * Logos and photos are shown at 24–300px, but some sites serve huge icons (one was 1254px / 1.1MB).
 * Shrink anything bigger than MAX_SIDE to a PNG at that size so the board stays light. Animated or
 * unreadable images are passed through unchanged.
 */
async function shrink(img: AvatarImage): Promise<AvatarImage> {
  try {
    const meta = await sharp(img.bytes).metadata();
    if ((meta.pages ?? 1) > 1 || Math.max(meta.width ?? 0, meta.height ?? 0) <= MAX_SIDE) return img;
    // Photos stay JPEG (as PNG they'd get bigger); logos and icons become PNG to keep transparency.
    const photo = meta.format === "jpeg" || meta.format === "webp";
    const resized = sharp(img.bytes).resize(MAX_SIDE, MAX_SIDE, { fit: "inside" });
    const out = photo
      ? await resized.jpeg({ quality: 85, mozjpeg: true }).toBuffer()
      : await resized.png({ compressionLevel: 9 }).toBuffer();
    // Never serve something heavier than the original.
    if (out.byteLength >= img.bytes.byteLength) return img;
    const bytes = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength) as ArrayBuffer;
    return { bytes, type: photo ? "image/jpeg" : "image/png", small: img.small };
  } catch {
    return img;
  }
}

/** Fetch a listing's current photo or logo, or null if there isn't one we can get. */
export async function fetchAvatar(platform: Platform, handle: string): Promise<AvatarImage | null> {
  const img = await findAvatar(platform, handle);
  return img && shrink(img);
}

async function findAvatar(platform: Platform, handle: string): Promise<AvatarImage | null> {
  if (platform === "website") {
    const host = handle.split("/")[0];
    // GitHub repos use the owner's avatar; every other site: its own declared icon, then Google's
    // favicon service, then a bare /favicon.ico.
    if (host === "github.com") return fetchImage(websiteLogoUrl(handle), true);
    return (
      (await declaredIcon(host)) ??
      (await fetchImage(websiteLogoUrl(handle), true)) ??
      (await firstImage([new URL(`https://${host}/favicon.ico`)]))
    );
  }
  const src =
    platform === "instagram"
      ? // The official API works from our servers; the page scrape only works from home connections (local dev).
        ((await instagramGraphPhoto(handle)) ?? (await instagramPhotoUrl(handle)))
      : `https://unavatar.io/${platform}/${encodeURIComponent(handle)}?fallback=false`;
  return src ? fetchImage(src, platform === "instagram") : null;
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
