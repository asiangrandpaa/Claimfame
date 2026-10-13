export type SocialPlatform = "instagram" | "youtube" | "tiktok" | "x";
/** "website" listings are businesses, products, apps, and other sites. */
export type Platform = SocialPlatform | "website";

export type Listing = {
  id: string;
  platform: Platform;
  /** Creator handle, or for websites the normalized key (domain, plus product path on shared hosts). */
  handle: string;
  profile_url: string;
  avatar_url: string | null;
  niche: string;
  /** Websites only: name and one-line description read from the site. */
  title: string | null;
  description: string | null;
  total_cents: number;
  /** Sum of payments since 00:00 UTC today. Computed, not stored. */
  today_cents: number;
  /** Visits from the board to the profile or website. */
  clicks: number;
  created_at: string;
  last_claimed_at: string;
  /** A free placement added by claimfame: ranks like any listing, but shown as "Complimentary". */
  complimentary: boolean;
};

export type BoardKey = "all" | "today";

/** One side of a fan war: which listing it backs, plus how the war shows it. */
export type BattleSide = {
  label: string;
  platform: Platform;
  handle: string;
  /** Category used if this side's first claim creates the listing. */
  niche: string;
  color: string;
};

/** A fan war at /vs/<slug>: two listings head to head. */
export type Battle = { slug: string; title: string; blurb: string | null; a: BattleSide; b: BattleSide };

export type TickerEvent = {
  id: string;
  /** What the ticker shows: "@handle" or a business name. */
  label: string;
  rank: number;
  amount_cents: number;
  created_at: string;
};
