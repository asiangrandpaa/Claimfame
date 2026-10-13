import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { listingName } from "./platforms";
import { rankBoard, type Ranked } from "./boards";
import { priceForRank, sortEntries } from "./rank";
import { SEED_EVENTS, SEED_LISTINGS } from "./seed";
import { supabaseAdmin } from "./supabase";
import type { Battle, Listing, Platform, TickerEvent } from "./types";

/** Cache tag for everything the board shows; the payment webhook expires it. */
export const BOARD_TAG = "board";

type ListingRow = Omit<Listing, "today_cents" | "platform"> & {
  platform: Platform;
  today_cents: number;
  today_date: string;
};

const utcToday = () => new Date().toISOString().slice(0, 10);

export async function getListings(): Promise<Listing[]> {
  "use cache";
  cacheTag(BOARD_TAG);
  cacheLife({ stale: 10, revalidate: 15, expire: 300 });

  const db = supabaseAdmin();
  if (!db) return SEED_LISTINGS; // No database configured: local preview with demo data.

  const { data, error } = await db
    .from("listings")
    .select(
      "id, platform, handle, profile_url, avatar_url, niche, title, description, total_cents, today_cents, today_date, clicks, created_at, last_claimed_at, complimentary",
    )
    .eq("hidden", false)
    .gt("total_cents", 0)
    .order("total_cents", { ascending: false })
    .limit(2000);
  if (error) {
    // Don't take the whole site down (or fail a deploy) over a database hiccup.
    console.error(`Loading listings failed: ${error.message}`);
    return [];
  }

  const today = utcToday();
  return (data as ListingRow[]).map(({ today_date, ...l }) => ({
    ...l,
    total_cents: Number(l.total_cents),
    clicks: Number(l.clicks),
    last_claimed_at: l.last_claimed_at ?? l.created_at,
    complimentary: Boolean(l.complimentary),
    today_cents: today_date === today ? Number(l.today_cents) : 0,
  }));
}

export async function getRecentEvents(): Promise<TickerEvent[]> {
  "use cache";
  cacheTag(BOARD_TAG);
  cacheLife({ stale: 10, revalidate: 15, expire: 300 });

  const db = supabaseAdmin();
  if (!db) return SEED_EVENTS;

  const { data, error } = await db
    .from("payments")
    .select("id, amount_cents, rank_after, created_at, listings!inner(platform, handle, title, hidden)")
    .eq("status", "succeeded")
    .eq("listings.hidden", false)
    .order("created_at", { ascending: false })
    .limit(12);
  if (error) {
    console.error(`Loading activity failed: ${error.message}`);
    return [];
  }

  return (data ?? []).map((p) => {
    const listing = Array.isArray(p.listings) ? p.listings[0] : p.listings;
    return {
      id: p.id,
      label: listing ? listingName(listing as { platform: Platform; handle: string; title: string | null }) : "",
      rank: p.rank_after ?? 0,
      amount_cents: Number(p.amount_cents),
      created_at: p.created_at,
    };
  });
}

/** A listing plus its all-time rank overall and within its niche, or null if it doesn't exist. */
export async function getRankedListing(id: string): Promise<(Listing & { rank: number; nicheRank: number }) | null> {
  const listings = await getListings();
  const sorted = sortEntries(listings.map((l) => ({ ...l, total: l.total_cents })));
  const index = sorted.findIndex((l) => l.id === id);
  if (index === -1) return null;
  const listing = sorted[index];
  const nicheRank = sorted.filter((l) => l.niche === listing.niche).findIndex((l) => l.id === id) + 1;
  return { ...listing, rank: index + 1, nicheRank };
}

export type ListingDetails = {
  listing: Listing;
  overall: { rank: number; of: number };
  niche: { rank: number; of: number };
  /** Rank on today's overall board, or null if nothing was paid for it today. */
  today: { rank: number; of: number } | null;
  /** Cheapest total a new listing needs to take this listing's spot in its category. */
  priceToTake: number;
  /** The rest of the category's top five. */
  neighbors: Ranked[];
};

/** The visible listing for a platform + normalized handle, if there is one. */
export async function findListingId(platform: Platform, handle: string): Promise<string | null> {
  return (await getListings()).find((l) => l.platform === platform && l.handle === handle)?.id ?? null;
}

/** Everything the listing details page shows, or null if the listing doesn't exist. */
export async function getListingDetails(id: string): Promise<ListingDetails | null> {
  const listings = await getListings();
  const listing = listings.find((l) => l.id === id);
  if (!listing) return null;

  const overall = rankBoard(listings, "all");
  const inNiche = rankBoard(
    listings.filter((l) => l.niche === listing.niche),
    "all",
  );
  const today = rankBoard(listings, "today");
  const rankOf = (board: Ranked[]) => board.find((r) => r.id === id)?.rank ?? 0;
  const nicheRank = rankOf(inNiche);

  return {
    listing,
    overall: { rank: rankOf(overall), of: overall.length },
    niche: { rank: nicheRank, of: inNiche.length },
    today: rankOf(today) ? { rank: rankOf(today), of: today.length } : null,
    priceToTake: priceForRank(inNiche, nicheRank),
    neighbors: inNiche.filter((r) => r.id !== id).slice(0, 5),
  };
}

/** Cache tag for the fan war definitions (they change only when a war is added by hand). */
export const BATTLES_TAG = "battles";

type BattleRow = { slug: string; title: string; blurb: string | null } & {
  [K in `${"a" | "b"}_${"label" | "platform" | "handle" | "niche" | "color"}`]: string;
};

const SEED_BATTLES: Battle[] = [
  {
    slug: "messi-vs-ronaldo",
    title: "Messi vs Ronaldo",
    blurb: "The oldest argument in football. Settle it.",
    a: { label: "Messi", platform: "instagram", handle: "leomessi", niche: "Sports & Athletes", color: "#75aadb" },
    b: { label: "Ronaldo", platform: "instagram", handle: "cristiano", niche: "Sports & Athletes", color: "#da291c" },
  },
];

/** Active fan wars, in display order. Totals come from the listings, read separately. */
export async function getBattles(): Promise<Battle[]> {
  "use cache";
  cacheTag(BATTLES_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const db = supabaseAdmin();
  if (!db) return SEED_BATTLES;
  const { data, error } = await db.from("battles").select("*").eq("active", true).order("sort");
  if (error) {
    console.error(`Loading battles failed: ${error.message}`);
    return [];
  }
  const side = (r: BattleRow, s: "a" | "b") => ({
    label: r[`${s}_label`],
    platform: r[`${s}_platform`] as Platform,
    handle: r[`${s}_handle`],
    niche: r[`${s}_niche`],
    color: r[`${s}_color`],
  });
  return (data as BattleRow[]).map((r) => ({
    slug: r.slug,
    title: r.title,
    blurb: r.blurb,
    a: side(r, "a"),
    b: side(r, "b"),
  }));
}
