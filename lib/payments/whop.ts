import "server-only";
import { unwrapWebhook } from "@whop/sdk/helpers";
import { envKey } from "../env";
import { claimIdOf, type PaymentEvent, type PaymentProvider } from "./types";

// Whop: each claim gets a checkout configuration with an inline one-time plan at that price.
// The REST call is used directly; the SDK is only used for webhook signature checks.

const API = () =>
  process.env.WHOP_ENVIRONMENT === "production" ? "https://api.whop.com/api/v1" : "https://sandbox-api.whop.com/api/v1";

const id = (paymentId: string) => `whop:${paymentId}`;

type WhopEvent = { type?: string; data?: Record<string, unknown> };

const str = (v: unknown) => (typeof v === "string" ? v : null);
const nested = (v: unknown, key: string) =>
  v && typeof v === "object" ? (v as Record<string, unknown>)[key] : undefined;

export const whopProvider: PaymentProvider = {
  name: "whop",

  configured: () => Boolean(envKey("WHOP_API_KEY") && envKey("WHOP_COMPANY_ID") && envKey("WHOP_WEBHOOK_SECRET")),

  async createCheckout({ claimId, amountCents, returnUrl }) {
    const key = envKey("WHOP_API_KEY");
    const companyId = envKey("WHOP_COMPANY_ID");
    if (!key || !companyId) throw new Error("Whop isn't configured.");

    const res = await fetch(`${API()}/checkout_configurations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Pin the API version this request shape was written against (newer versions rename company_id).
        "Api-Version-Date": "2026-06-20",
      },
      body: JSON.stringify({
        mode: "payment",
        currency: "usd",
        metadata: { claim_id: claimId },
        redirect_url: returnUrl,
        plan: {
          company_id: companyId,
          currency: "usd",
          plan_type: "one_time",
          initial_price: amountCents / 100,
          title: "Leaderboard placement",
          visibility: "hidden",
          product: { external_identifier: "claimfame-placement", title: "claimfame.lol placement" },
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const body = (await res.json().catch(() => null)) as { id?: string; purchase_url?: string } | null;
    if (!res.ok || !body?.purchase_url || !body.id) {
      throw new Error(`Whop checkout failed (${res.status}): ${JSON.stringify(body)?.slice(0, 300)}`);
    }
    return { url: body.purchase_url, sessionId: body.id };
  },

  parseWebhook(rawBody, headers): PaymentEvent {
    const event = unwrapWebhook<WhopEvent>(rawBody, {
      headers: Object.fromEntries(headers),
      key: envKey("WHOP_WEBHOOK_SECRET"),
    });
    const data = event.data ?? {};
    const type = event.type ?? "unknown";

    switch (type) {
      case "payment.succeeded": {
        const paymentId = str(data.id);
        if (!paymentId) return { type: "ignored", eventType: type };
        return {
          type: "paid",
          claimId: claimIdOf(data.metadata),
          paymentId: id(paymentId),
          email: str(data.customer_email) ?? str(nested(data.user, "email")),
        };
      }
      case "payment.failed":
      case "payment.canceled":
        return { type: "failed", claimId: claimIdOf(data.metadata) };
      case "refund.created":
      case "refund.updated": {
        const paymentId = str(data.payment_id) ?? str(nested(data.payment, "id"));
        if (data.status !== "succeeded" || !paymentId) return { type: "ignored", eventType: type };
        return { type: "reversed", paymentId: id(paymentId), reason: "refunded" };
      }
      case "dispute.created":
      case "dispute.updated": {
        const paymentId = str(nested(data.payment, "id")) ?? str(data.payment_id);
        if (!paymentId) return { type: "ignored", eventType: type };
        // Won or prevented disputes put the amount back; anything else keeps it off the board.
        if (data.status === "won" || data.status === "prevented" || data.status === "warning_closed") {
          return { type: "restored", paymentId: id(paymentId) };
        }
        return { type: "reversed", paymentId: id(paymentId), reason: "disputed" };
      }
      default:
        return { type: "ignored", eventType: type };
    }
  },
};
