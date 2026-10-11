import type { Platform } from "./types";

export const PLATFORMS: Platform[] = ["instagram", "youtube", "tiktok", "x"];

export const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
};

const HANDLE_RE: Record<Platform, RegExp> = {
  instagram: /^[a-z0-9._]{1,30}$/,
  youtube: /^[a-z0-9._-]{3,30}$/,
  tiktok: /^[a-z0-9._]{2,24}$/,
  x: /^[a-z0-9_]{1,15}$/,
};

// First path segments that are pages, not profiles.
const RESERVED: Record<Platform, string[]> = {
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

// Slurs blocked anywhere in a handle; milder words only when they're a whole part of it
// (so real names like "nazira" or words like "retardant" still work).
const BLOCKED_ANYWHERE = ["nigger", "nigga", "faggot", "hitler", "kkk"];
const BLOCKED_PARTS = ["nazi", "nazis", "retard", "retarded", "porn", "porno", "xxx"];

const HOSTS: Record<string, Platform> = {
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
  "vm.tiktok.com",
  "vt.tiktok.com",
  "youtu.be",
  "instagr.am",
];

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
  }
}

/** Our cached photo proxy (see app/api/avatar). Stored on new listings as avatar_url. */
export function avatarUrl(platform: Platform, handle: string): string {
  return `/api/avatar/${platform}/${encodeURIComponent(handle)}`;
}

export function validateHandle(platform: Platform, raw: string): ParseResult {
  const handle = raw.toLowerCase().replace(/^@/, "");
  if (!HANDLE_RE[platform].test(handle)) {
    return { ok: false, error: `That doesn't look like a valid ${PLATFORM_LABEL[platform]} handle.` };
  }
  if (RESERVED[platform].includes(handle)) {
    return { ok: false, error: "That's not a profile link." };
  }
  const parts = handle.split(/[._\-\d]+/);
  if (
    BLOCKED_ANYWHERE.some((w) => handle.replace(/[._-]/g, "").includes(w)) ||
    parts.some((p) => BLOCKED_PARTS.includes(p))
  ) {
    return { ok: false, error: "That handle isn't allowed." };
  }
  return { ok: true, platform, handle };
}

/** Parse a pasted profile link (or bare @handle) into (platform, handle). */
export function parseProfile(input: string): ParseResult {
  const text = input.trim();
  if (!text) return { ok: false, error: "Paste a profile link." };

  // Bare handle: "@name", "name", or "name.with.dots" that isn't one of our domains.
  const looksLikeOurDomain = Object.keys(HOSTS).some((h) =>
    text
      .toLowerCase()
      .replace(/^www\./, "")
      .startsWith(h),
  );
  if (/^@[a-zA-Z0-9._-]{1,30}$/.test(text) || (/^[a-zA-Z0-9._-]{1,30}$/.test(text) && !looksLikeOurDomain)) {
    return { ok: false, needsPlatform: true, handle: text.replace(/^@/, "").toLowerCase() };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return { ok: false, error: "That's not a valid link." };
  }

  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|mobile\.)/, "");
  const platform = HOSTS[host];
  if (CHAT_HOSTS.includes(host)) {
    return { ok: false, error: "Chat and invite links aren't allowed. Paste a profile link instead." };
  }
  if (SHORTENER_HOSTS.includes(host)) {
    return {
      ok: false,
      error: "Short links aren't allowed. Paste the full profile link, like instagram.com/yourname.",
    };
  }
  if (!platform) {
    return { ok: false, error: "Only Instagram, YouTube, TikTok or X profile links." };
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (!first) return { ok: false, error: "That link has no profile in it." };

  if (platform === "youtube" || platform === "tiktok") {
    if (!first.startsWith("@")) {
      return {
        ok: false,
        error: platform === "youtube" ? "Use your youtube.com/@handle link." : "Use your tiktok.com/@handle link.",
      };
    }
    return validateHandle(platform, first.slice(1));
  }

  return validateHandle(platform, first);
}
