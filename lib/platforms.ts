import type { ListingKind } from "./niches";
import type { Platform, SocialPlatform } from "./types";

/** Social platforms (creators). Websites (businesses) are platform "website". */
export const PLATFORMS: SocialPlatform[] = ["instagram", "youtube", "tiktok", "x"];
export const ALL_PLATFORMS: Platform[] = [...PLATFORMS, "website"];

export const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
  website: "Website",
};

export function kindOf(platform: Platform): ListingKind {
  return platform === "website" ? "business" : "creator";
}

const HANDLE_RE: Record<SocialPlatform, RegExp> = {
  instagram: /^[a-z0-9._]{1,30}$/,
  youtube: /^[a-z0-9._-]{3,30}$/,
  tiktok: /^[a-z0-9._]{2,24}$/,
  x: /^[a-z0-9_]{1,15}$/,
};

// First path segments that are pages, not profiles.
const RESERVED: Record<SocialPlatform, string[]> = {
  instagram: ["p", "reel", "reels", "stories", "explore", "accounts", "direct", "tv", "about", "legal", "developer"],
  youtube: [],
  tiktok: [],
  x: [
    "home",
    "i",
    "search",
    "explore",
    "intent",
    "share",
    "messages",
    "notifications",
    "settings",
    "login",
    "signup",
    "tos",
    "privacy",
    "hashtag",
    "compose",
    "logout",
    "about",
  ],
};

// Slurs blocked anywhere; milder words only as a whole part (so "nazira" or "retardant" still work).
const BLOCKED_ANYWHERE = ["nigger", "nigga", "faggot", "hitler", "kkk"];
const BLOCKED_PARTS = [
  "nazi",
  "nazis",
  "retard",
  "retarded",
  "porn",
  "porno",
  "xxx",
  "sex",
  "nsfw",
  "escort",
  "escorts",
  "casino",
  "betting",
];

const SOCIAL_HOSTS: Record<string, SocialPlatform> = {
  "instagram.com": "instagram",
  "youtube.com": "youtube",
  "tiktok.com": "tiktok",
  "x.com": "x",
  "twitter.com": "x",
};

const CHAT_HOSTS = [
  "t.me",
  "telegram.me",
  "wa.me",
  "chat.whatsapp.com",
  "whatsapp.com",
  "discord.gg",
  "discord.com",
  "m.me",
  "signal.me",
  "snapchat.com",
];
const SHORTENER_HOSTS = [
  "bit.ly",
  "tinyurl.com",
  "linktr.ee",
  "lnk.bio",
  "beacons.ai",
  "t.co",
  "goo.gl",
  "rb.gy",
  "cutt.ly",
  "is.gd",
  "ow.ly",
  "vm.tiktok.com",
  "vt.tiktok.com",
  "youtu.be",
  "instagr.am",
];
// Adult platforms are never allowed, whether as a profile or a website.
const ADULT_HOSTS = ["onlyfans.com", "fansly.com", "pornhub.com", "xvideos.com", "chaturbate.com", "stripchat.com"];

/**
 * Sites that host many products under one domain: keep the part of the path that identifies the
 * product, so two different GitHub repos or apps don't share one listing.
 */
const PATH_SEGMENTS: Record<string, number> = {
  "github.com": 2,
  "gitlab.com": 2,
  "huggingface.co": 2,
  "producthunt.com": 2,
  "linkedin.com": 2,
  "facebook.com": 1,
  "medium.com": 1,
  "npmjs.com": 2,
  "pypi.org": 2,
  "figma.com": 3,
  "behance.net": 1,
  "dribbble.com": 1,
  "reddit.com": 2,
  "apps.microsoft.com": 2,
};

// Bare text like "myshop.com" counts as a website only with a recognizable TLD; otherwise
// "zara.fits" is treated as a handle.
const COMMON_TLDS = new Set(
  (
    "com net org io ai app co dev xyz in me so gg lol tech store shop site online biz info us uk de fr es it nl " +
    "ca au jp br ru cn sg ae tv fm to cc ly sh is page link pro club live studio design agency digital cloud " +
    "world life today news blog art inc ltd llc academy software tools build run fun one space website email"
  ).split(" "),
);

export type ParseResult =
  | { ok: true; platform: Platform; handle: string }
  | { ok: false; needsPlatform: true; handle: string }
  | { ok: false; needsPlatform?: false; error: string };

export function profileUrl(platform: Platform, handle: string): string {
  switch (platform) {
    case "instagram":
      return `https://instagram.com/${handle}`;
    case "youtube":
      return `https://youtube.com/@${handle}`;
    case "tiktok":
      return `https://tiktok.com/@${handle}`;
    case "x":
      return `https://x.com/${handle}`;
    case "website":
      return `https://${handle}`;
  }
}

/** How a listing is named on the board: "@handle" for creators, the domain for businesses. */
export function displayHandle(platform: Platform, handle: string): string {
  return platform === "website" ? handle : `@${handle}`;
}

/**
 * A listing's public page: /product/<site> for businesses (product paths keep their slashes, e.g.
 * /product/github.com/vercel/next.js) and /<platform>/<handle> for creators, e.g. /x/axelmtn5.
 */
export function listingPath(l: { platform: Platform; handle: string }): string {
  if (l.platform === "website") return `/product/${l.handle.split("/").map(encodeURIComponent).join("/")}`;
  return `/${l.platform}/${encodeURIComponent(l.handle)}`;
}

// Social platforms ignore UTM tags, so only websites get one.
const SOCIAL_LINK = /(^|\.)(instagram|youtube|tiktok|x|twitter)\.com$/i;

/**
 * Where a listing links out to, tagged so website owners see claimfame in their analytics:
 * https://pastily.app → https://pastily.app/?utm_source=claimfame.lol. Social profiles stay as they are,
 * and an existing utm_source is kept.
 */
export function outboundUrl(href: string): string {
  try {
    const url = new URL(href);
    if (SOCIAL_LINK.test(url.hostname) || url.searchParams.has("utm_source")) return href;
    url.searchParams.set("utm_source", "claimfame.lol");
    return url.toString();
  } catch {
    return href;
  }
}

/** The name a listing shows on the board: the site's name for businesses, "@handle" for creators. */
export function listingName(l: { platform: Platform; handle: string; title?: string | null }): string {
  return l.platform === "website" ? (l.title ?? l.handle) : `@${l.handle}`;
}

/** Our cached photo/logo proxy (see app/api/avatar). Stored on new listings as avatar_url. */
export function avatarUrl(platform: Platform, handle: string): string {
  return `/api/avatar/${platform}/${encodeURIComponent(handle)}`;
}

const isBlocked = (text: string) => {
  const parts = text.split(/[._\-\d/]+/);
  return (
    BLOCKED_ANYWHERE.some((w) => text.replace(/[._\-/]/g, "").includes(w)) ||
    parts.some((p) => BLOCKED_PARTS.includes(p))
  );
};

const WEBSITE_KEY_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(\/[a-z0-9._~%!$&'()*+,;=:@?/-]*)?$/;

export function validateHandle(platform: Platform, raw: string): ParseResult {
  if (platform === "website") {
    const key = raw.toLowerCase();
    if (key.length > 120 || !WEBSITE_KEY_RE.test(key)) return { ok: false, error: "That doesn't look like a website." };
    if (isBlocked(key) || ADULT_HOSTS.some((h) => key === h || key.startsWith(`${h}/`))) {
      return { ok: false, error: "That site isn't allowed." };
    }
    return { ok: true, platform, handle: key };
  }

  const handle = raw.toLowerCase().replace(/^@/, "");
  if (!HANDLE_RE[platform].test(handle)) {
    return { ok: false, error: `That doesn't look like a valid ${PLATFORM_LABEL[platform]} handle.` };
  }
  if (RESERVED[platform].includes(handle)) {
    return { ok: false, error: "That's not a profile link." };
  }
  if (isBlocked(handle)) return { ok: false, error: "That handle isn't allowed." };
  return { ok: true, platform, handle };
}

/** Normalize a website URL to its listing key: the host, plus the product path on shared hosts. */
function websiteKey(url: URL, host: string): string {
  const segments = url.pathname
    .split("/")
    .filter(Boolean)
    .map((s) => s.toLowerCase());

  if (host === "apps.apple.com") {
    const id = segments.find((s) => /^id\d+$/.test(s));
    return id ? `apps.apple.com/app/${id}` : host;
  }
  if (host === "play.google.com") {
    const id = url.searchParams.get("id");
    return id ? `play.google.com/store/apps/details?id=${id.toLowerCase()}` : host;
  }
  if (host === "chromewebstore.google.com" || host === "chrome.google.com") {
    const id = segments.find((s) => /^[a-p]{32}$/.test(s));
    return id ? `chromewebstore.google.com/detail/${id}` : host;
  }

  const keep = PATH_SEGMENTS[host] ?? 0;
  const path = segments.slice(0, keep).join("/");
  return path ? `${host}/${path}` : host;
}

/** Parse a pasted link (profile or website) or a bare @handle. */
export function parseProfile(input: string): ParseResult {
  const text = input.trim();
  if (!text) return { ok: false, error: "Paste a profile or website link." };

  // Bare handle: "@name" or "name"; "name.dots" only when it isn't a recognizable domain.
  if (/^@[a-zA-Z0-9._-]{1,30}$/.test(text)) {
    return { ok: false, needsPlatform: true, handle: text.slice(1).toLowerCase() };
  }
  if (/^[a-zA-Z0-9._-]{1,30}$/.test(text)) {
    const tld = text.includes(".") ? text.toLowerCase().split(".").pop()! : "";
    const looksLikeDomain =
      COMMON_TLDS.has(tld) || Object.keys(SOCIAL_HOSTS).some((h) => text.toLowerCase().endsWith(h));
    if (!looksLikeDomain) return { ok: false, needsPlatform: true, handle: text.toLowerCase() };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return { ok: false, error: "That's not a valid link." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, error: "That's not a valid link." };

  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|mobile\.)/, "");
  if (CHAT_HOSTS.includes(host)) {
    return { ok: false, error: "Chat and invite links aren't allowed. Paste a profile or website link instead." };
  }
  if (SHORTENER_HOSTS.includes(host)) {
    return { ok: false, error: "Short links aren't allowed. Paste the full link, like instagram.com/yourname." };
  }
  if (ADULT_HOSTS.includes(host)) return { ok: false, error: "That site isn't allowed." };
  if (/^\d+(\.\d+){3}$/.test(host) || host === "localhost" || !host.includes(".")) {
    return { ok: false, error: "That's not a valid website." };
  }

  const social = SOCIAL_HOSTS[host];
  if (!social) return validateHandle("website", websiteKey(url, host));

  const segments = url.pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (!first) return { ok: false, error: "That link has no profile in it." };

  if (social === "youtube" || social === "tiktok") {
    if (!first.startsWith("@")) {
      return {
        ok: false,
        error: social === "youtube" ? "Use your youtube.com/@handle link." : "Use your tiktok.com/@handle link.",
      };
    }
    return validateHandle(social, first.slice(1));
  }
  return validateHandle(social, first);
}
