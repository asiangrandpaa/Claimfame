// Rank rules shared by the client (previews) and, later, the server (validation).
// All amounts here are whole dollars.

export const MIN_NEW = 1; // first payment for a new listing
export const MIN_RAISE = 1; // raising an existing listing
export const MAX_CHARGE = 999_999; // per payment; totals themselves are uncapped
export const TOP_PREMIUM = 1; // how much more than the current #1 it takes to pass them

export type Entry = { id: string; total: number; created_at: string };

/** One leaderboard a payment counts toward, plus the listing being paid for (if it exists). */
export type BoardCheck = { sorted: Entry[]; self?: Entry };

/** Sort by total desc; ties go to the older listing. */
export function sortEntries<T extends Entry>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.total - a.total || a.created_at.localeCompare(b.created_at));
}

/** Rank `total` would reach. `self` is the existing listing being raised, if any. */
export function rankFor(sorted: Entry[], total: number, self?: Entry): number {
  let above = 0;
  for (const e of sorted) {
    if (self && e.id === self.id) continue;
    if (e.total > total || (e.total === total && (!self || e.created_at < self.created_at))) above++;
  }
  return above + 1;
}

/** Cheapest total that reaches `rank` (may exceed what one payment allows; see `chargeAllowed`). */
export function priceForRank(sorted: Entry[], rank: number, self?: Entry): number {
  const others = sorted.filter((e) => !self || e.id !== self.id);
  const target = others[rank - 1];
  const floor = minTotal(self);
  if (!target) return floor;
  return Math.max(floor, target.total + (rank === 1 ? TOP_PREMIUM : 1));
}

/** Lowest allowed total: $1 for a new listing, current + $1 when raising. */
export function minTotal(self?: Entry): number {
  return self ? self.total + MIN_RAISE : MIN_NEW;
}

/**
 * A payment adds the same `charge` to every board it counts toward (all-time, today,
 * and the niche versions of both). It's only allowed if, on every one of those boards,
 * the new total doesn't land between that board's #1 and #1 + TOP_PREMIUM. Otherwise a niche
 * claim could take #1 overall for less than the premium. (At a $1 premium this never blocks.)
 */
export function chargeAllowed(boards: BoardCheck[], charge: number): boolean {
  if (!Number.isInteger(charge) || charge < MIN_RAISE || charge > MAX_CHARGE) return false;
  return boards.every(({ sorted, self }) => {
    const leader = sorted.find((e) => !self || e.id !== self.id);
    if (!leader) return true;
    const total = (self?.total ?? 0) + charge;
    return total <= leader.total || total >= leader.total + TOP_PREMIUM;
  });
}

/**
 * Snap a target total on the active board to the nearest allowed one, searching in `dir`.
 * `active` should also be in `boards`. Returns null if nothing allowed exists that way.
 */
export function snapTotal(active: BoardCheck, boards: BoardCheck[], total: number, dir: 1 | -1): number | null {
  const base = active.self?.total ?? 0;
  const lo = minTotal(active.self);
  const hi = base + MAX_CHARGE;
  for (let v = Math.min(hi, Math.max(lo, total)), i = 0; v >= lo && v <= hi && i < 200; v += dir, i++) {
    if (chargeAllowed(boards, v - base)) return v;
  }
  return null;
}
