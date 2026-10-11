export type Platform = "instagram" | "youtube" | "tiktok" | "x";

export type Listing = {
  id: string;
  platform: Platform;
  handle: string;
  profile_url: string;
  avatar_url: string | null;
  niche: string;
  total_cents: number;
  /** Sum of payments since 00:00 UTC today. Computed, not stored. */
  today_cents: number;
  created_at: string;
};

export type BoardKey = "all" | "today";

export type TickerEvent = {
  id: string;
  handle: string;
  rank: number;
  amount_cents: number;
  created_at: string;
};
