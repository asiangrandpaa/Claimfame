import "server-only";
import { avatarUrl, displayHandle } from "./platforms";
import { sortEntries } from "./rank";
import type { Battle, BattleSide, Listing } from "./types";

// A fan war's live state. Each side is just a listing on the board, so its total is that listing's
// all-time total; backing a side is a normal claim (see app/vs/[slug]).

export type SideState = BattleSide & {
  /** "@leomessi", or the domain for websites. */
  name: string;
  avatar: string;
  /** Whole dollars, all-time. */
  total: number;
  /** The listing's board entry, if it exists yet (first backer creates it). */
  entry: { id: string; total: number; created_at: string } | null;
};

export type BattleState = {
  battle: Battle;
  a: SideState;
  b: SideState;
  /** The whole board, for previewing the overall rank a backing would reach. */
  board: { id: string; total: number; created_at: string }[];
};

const entryOf = (l: Listing) => ({ id: l.id, total: Math.round(l.total_cents / 100), created_at: l.created_at });

export function battleState(battle: Battle, listings: Listing[]): BattleState {
  const side = (s: BattleSide): SideState => {
    const listing = listings.find((l) => l.platform === s.platform && l.handle === s.handle);
    return {
      ...s,
      name: displayHandle(s.platform, s.handle),
      avatar: listing?.avatar_url ?? avatarUrl(s.platform, s.handle),
      total: listing ? Math.round(listing.total_cents / 100) : 0,
      entry: listing ? entryOf(listing) : null,
    };
  };
  return { battle, a: side(battle.a), b: side(battle.b), board: sortEntries(listings.map(entryOf)) };
}

/** "Ronaldo leads by $3", or a nudge when it's level. */
export function leadLine(a: SideState, b: SideState): string {
  if (a.total === b.total) return a.total === 0 ? "No one's backed a side yet. First $1 takes the lead." : "Dead even.";
  const [lead, trail] = a.total > b.total ? [a, b] : [b, a];
  return `${lead.label} leads by $${(lead.total - trail.total).toLocaleString("en-US")}`;
}

/** Share of the combined total for side A, 0–100 (50 when nobody has backed either side). */
export function shareOfA(a: SideState, b: SideState): number {
  const sum = a.total + b.total;
  return sum === 0 ? 50 : Math.round((a.total / sum) * 100);
}
