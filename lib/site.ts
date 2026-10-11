// Business details shown on the legal and contact pages.
// Edit these if your details change (e.g. you register a business).

export const SITE = {
  name: "claimfame.lol",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://claimfame.lol",
  email: "support@claimfame.lol",
  // Your legal name exactly as on your PAN card. Individuals can run this without a registered business.
  operator: "Chaitanya Rathod",
  // City and state only; your street address stays private (it goes in Razorpay's KYC form, not here).
  location: "India",
  jurisdiction: "India",
  lastUpdated: "October 11, 2026",
};

/**
 * Preview mode: shows a "demo data" banner and keeps search engines out.
 * It stays on until NEXT_PUBLIC_LAUNCHED=true is set, so a forgotten setting fails safe.
 */
export const PREVIEW = process.env.NEXT_PUBLIC_LAUNCHED !== "true";

/** True when the active payment provider is in a test/sandbox mode (no real money moves). */
export function paymentsInTestMode(): boolean {
  if (process.env.PAYMENTS_PROVIDER === "whop") return process.env.WHOP_ENVIRONMENT !== "production";
  return process.env.DODO_PAYMENTS_ENVIRONMENT !== "live_mode";
}
