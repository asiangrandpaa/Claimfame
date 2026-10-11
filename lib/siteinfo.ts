import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

// Reads a business website's name and one-line description, like a link preview. The URL comes
// from users, so refuse anything that resolves to a private or internal address.

const PRIVATE_V4 = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

function isPrivate(address: string): boolean {
  if (isIP(address) === 6) {
    const a = address.toLowerCase();
    return a === "::1" || a.startsWith("fc") || a.startsWith("fd") || a.startsWith("fe80") || a.startsWith("::ffff:");
  }
  return PRIVATE_V4.some((re) => re.test(address));
}

/** True when the URL is https/http on a public hostname. */
export async function isPublicUrl(url: URL): Promise<boolean> {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (isIP(url.hostname)) return false;
  try {
    const addresses = await lookup(url.hostname, { all: true });
    return addresses.length > 0 && addresses.every((a) => !isPrivate(a.address));
  } catch {
    return false;
  }
}

const UA = "Mozilla/5.0 (compatible; claimfame-preview/1.0)";

/**
 * Fetch a user-supplied URL, following redirects by hand so every hop is re-checked against private
 * addresses. Returns the final response (which may be an error status), or null if a hop isn't public.
 */
export async function fetchPublic(start: URL, headers: Record<string, string> = { "User-Agent": UA }) {
  let url = start;
  for (let hop = 0; hop < 4; hop++) {
    if (!(await isPublicUrl(url))) return null;
    const res = await fetch(url, { redirect: "manual", headers, signal: AbortSignal.timeout(5000) });
    const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return Object.assign(res, { finalUrl: url });
    url = new URL(next, url);
  }
  return null;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " };

function clean(text: string | undefined, max: number): string | null {
  if (!text) return null;
  const value = text
    .replace(/&(#?\w+);/g, (m, e: string) =>
      e.startsWith("#x")
        ? String.fromCodePoint(parseInt(e.slice(2), 16))
        : e.startsWith("#")
          ? String.fromCodePoint(Number(e.slice(1)))
          : (ENTITIES[e] ?? m),
    )
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!value) return null;
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

function meta(html: string, attr: "property" | "name", key: string): string | undefined {
  const tag = html.match(new RegExp(`<meta[^>]+${attr}=["']${key}["'][^>]*>`, "i"))?.[0];
  return tag?.match(/content=["']([^"']*)["']/i)?.[1];
}

/**
 * `product` is for listings on shared hosts (a GitHub repo, an App Store app): there the page title names the
 * product, while og:site_name would just say "GitHub".
 */
export async function fetchSiteInfo(
  href: string,
  { product = false }: { product?: boolean } = {},
): Promise<{ title: string | null; description: string | null }> {
  const empty = { title: null, description: null };
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return empty;
  }

  try {
    const res = await fetchPublic(url, { "User-Agent": UA, Accept: "text/html" });
    if (!res?.ok || !(res.headers.get("content-type") ?? "").includes("html")) return empty;

    // Only the <head> matters; cap how much we read.
    const html = (await res.text()).slice(0, 200_000);
    const pageTitle = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
    const title = product
      ? (meta(html, "property", "og:title") ?? pageTitle)
      : (meta(html, "property", "og:site_name") ?? meta(html, "property", "og:title") ?? pageTitle);
    const description = meta(html, "property", "og:description") ?? meta(html, "name", "description");
    return { title: clean(title, 80), description: clean(description, 160) };
  } catch {
    return empty;
  }
}
