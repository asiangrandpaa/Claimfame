// Leaderboard construction shared by the page (previews) and the server (checkout validation).
import { type BoardCheck, type Entry, sortEntries } from "./rank";
import type { BoardKey, Listing } from "./types";

export type Ranked = Listing & { rank: number; total: number };

/** Listings ranked on one board, in whole dollars. Listings with nothing on that board are left out. */
export function rankBoard(listings: Listing[], key: BoardKey): Ranked[] {
  const rows = listings
    .map((l) => ({ ...l, total: Math.round((key === "all" ? l.total_cents : l.today_cents) / 100) }))
    .filter((l) => l.total > 0);
  return sortEntries(rows).map((l, i) => ({ ...l, rank: i + 1 }));
}

export function selfOn(board: Ranked[], existing?: Listing): Entry | undefined {
  if (!existing) return undefined;
  return {
    id: existing.id,
    total: board.find((r) => r.id === existing.id)?.total ?? 0,
    created_at: existing.created_at,
  };
}

export function boardCheck(listings: Listing[], key: BoardKey, existing?: Listing): BoardCheck {
  const sorted = rankBoard(listings, key);
  return { sorted, self: selfOn(sorted, existing) };
}

/**
 * Every board one payment counts toward: overall all-time, overall today, and (once the
 * niche is known) the niche's all-time and today boards. Index 0 is always overall all-time.
 */
export function paymentBoards(listings: Listing[], existing: Listing | undefined, niche: string | null): BoardCheck[] {
  const inNiche = niche ? listings.filter((l) => l.niche === niche) : [];
  return [
    boardCheck(listings, "all", existing),
    boardCheck(listings, "today", existing),
    ...(niche ? [boardCheck(inNiche, "all", existing), boardCheck(inNiche, "today", existing)] : []),
  ];
}
