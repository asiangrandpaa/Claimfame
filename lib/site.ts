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
  lastUpdated: "October 14, 2026",
};

/**
 * Browser-side Supabase access, used only for the live "online" count. Publishable keys are public by design;
 * the database stays protected by row-level security.
 */
export const SUPABASE_PUBLIC = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "https://eislsgyxnppcjaomofby.supabase.co",
  key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "sb_publishable_vrNqA9MQFcl8zW-3AEjDDg_kH-P-4VL",
};

/**
 * Preview mode: keeps search engines out (noindex + robots.txt).
 * It stays on until NEXT_PUBLIC_LAUNCHED=true is set, so a forgotten setting fails safe.
 */
export const PREVIEW = process.env.NEXT_PUBLIC_LAUNCHED !== "true";

/** The provider that runs checkout, named on the legal pages so they always match PAYMENTS_PROVIDER. */
export const PAYMENT_PROVIDER =
  process.env.PAYMENTS_PROVIDER === "whop"
    ? { name: "Whop", url: "https://whop.com", terms: "https://whop.com/tos/", privacy: "https://whop.com/privacy/" }
    : {
        name: "Dodo Payments",
        url: "https://dodopayments.com",
        terms: "https://dodopayments.com/legal/terms-of-use",
        privacy: "https://dodopayments.com/legal/privacy-policy",
      };

/** True when the active payment provider is in a test/sandbox mode (no real money moves). */
export function paymentsInTestMode(): boolean {
  if (process.env.PAYMENTS_PROVIDER === "whop") return process.env.WHOP_ENVIRONMENT !== "production";
  return process.env.DODO_PAYMENTS_ENVIRONMENT !== "live_mode";
}
