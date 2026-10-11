import "server-only";
import { sortEntries } from "./rank";
import { SEED_EVENTS, SEED_LISTINGS } from "./seed";
import type { Listing, TickerEvent } from "./types";

// Step 1: seed data. Step 2 swaps these for Supabase queries.

export async function getListings(): Promise<Listing[]> {
  return SEED_LISTINGS;
}

export async function getRecentEvents(): Promise<TickerEvent[]> {
  return SEED_EVENTS;
}

/** A listing plus its all-time rank overall and within its niche, or null if it doesn't exist. */
export async function getRankedListing(
  id: string,
): Promise<(Listing & { rank: number; nicheRank: number }) | null> {
  const listings = await getListings();
  const sorted = sortEntries(listings.map((l) => ({ ...l, total: l.total_cents })));
  const index = sorted.findIndex((l) => l.id === id);
  if (index === -1) return null;
  const listing = sorted[index];
  const nicheRank = sorted.filter((l) => l.niche === listing.niche).findIndex((l) => l.id === id) + 1;
  return { ...listing, rank: index + 1, nicheRank };
}
