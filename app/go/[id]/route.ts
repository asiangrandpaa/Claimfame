import { getListings } from "@/lib/data";
import { SITE } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase";

// Board links go through here so visits can be counted, then redirect to the profile or site.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Crawlers and link-preview bots shouldn't inflate click counts.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|headless/i;

// Social platforms ignore UTM tags, so only websites get one.
const SOCIAL = /(^|\.)(instagram|youtube|tiktok|x|twitter)\.com$/i;

/** Tag website visits so owners see claimfame in their analytics, e.g. ?utm_source=claimfame.lol. */
function withSource(href: string): string {
  try {
    const url = new URL(href);
    if (SOCIAL.test(url.hostname) || url.searchParams.has("utm_source")) return href;
    url.searchParams.set("utm_source", SITE.name);
    return url.toString();
  } catch {
    return href;
  }
}

export async function GET(req: Request, ctx: RouteContext<"/go/[id]">) {
  const { id } = await ctx.params;
  const db = supabaseAdmin();

  if (!db) {
    // Local preview without a database: just follow the demo listing's link.
    const listing = (await getListings()).find((l) => l.id === id);
    return Response.redirect(listing ? withSource(listing.profile_url) : new URL("/", req.url), 307);
  }
  if (!UUID.test(id)) return Response.redirect(new URL("/", req.url), 307);

  let target: string | null = null;
  if (BOT.test(req.headers.get("user-agent") ?? "")) {
    const { data } = await db.from("listings").select("profile_url").eq("id", id).eq("hidden", false).maybeSingle();
    target = data?.profile_url ?? null;
  } else {
    const { data } = await db.rpc("record_click", { p_listing_id: id });
    target = typeof data === "string" ? data : null;
  }

  return new Response(null, {
    status: 307,
    headers: { Location: target ? withSource(target) : new URL("/", req.url).toString(), "Cache-Control": "no-store" },
  });
}
