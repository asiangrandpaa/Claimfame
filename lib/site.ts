// Business details shown on the legal and contact pages.
// ✏️ Replace every [bracketed] value before applying to Razorpay or launching.

export const SITE = {
  name: "claimfame.lol",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://claimfame.lol",
  email: "support@claimfame.lol",
  operator: "[Your full legal name or business name]",
  address: "[Street address, City, State, PIN, India]",
  jurisdiction: "[City], India",
  lastUpdated: "October 11, 2026",
};

/**
 * Preview mode: shows a "demo data" banner and keeps search engines out.
 * It stays on until NEXT_PUBLIC_LAUNCHED=true is set, so a forgotten setting fails safe.
 */
export const PREVIEW = process.env.NEXT_PUBLIC_LAUNCHED !== "true";
