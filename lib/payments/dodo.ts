import "server-only";
import DodoPayments from "dodopayments";
import { envKey } from "../env";
import { claimIdOf, type PaymentProvider } from "./types";

// Dodo Payments: merchant of record; one pay-what-you-want product priced per claim.

let client: DodoPayments | null | undefined;

function dodo(): DodoPayments | null {
  if (client !== undefined) return client;
  const key = envKey("DODO_PAYMENTS_API_KEY");
  client = key
    ? new DodoPayments({
        bearerToken: key,
        webhookKey: envKey("DODO_PAYMENTS_WEBHOOK_KEY") ?? null,
        environment: process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
      })
    : null;
  return client;
}

const id = (paymentId: string) => `dodo:${paymentId}`;

export const dodoProvider: PaymentProvider = {
  name: "dodo",

  configured: () => Boolean(dodo() && envKey("DODO_PRODUCT_ID") && envKey("DODO_PAYMENTS_WEBHOOK_KEY")),

  async createCheckout({ claimId, amountCents, returnUrl }) {
    const api = dodo();
    const productId = envKey("DODO_PRODUCT_ID");
    if (!api || !productId) throw new Error("Dodo isn't configured.");

    // The product must have pay-what-you-want enabled so `amount` sets the price.
    const session = await api.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1, amount: amountCents }],
      metadata: { claim_id: claimId },
      return_url: returnUrl,
    });
    if (!session.checkout_url) throw new Error("Dodo didn't return a checkout URL.");
    return { url: session.checkout_url, sessionId: session.session_id };
  },

  parseWebhook(rawBody, headers) {
    const api = dodo();
    if (!api || !envKey("DODO_PAYMENTS_WEBHOOK_KEY")) throw new Error("Dodo webhooks aren't configured.");

    const event = api.webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": headers.get("webhook-id") ?? "",
        "webhook-signature": headers.get("webhook-signature") ?? "",
        "webhook-timestamp": headers.get("webhook-timestamp") ?? "",
      },
    });

    switch (event.type) {
      case "payment.succeeded":
        return {
          type: "paid",
          claimId: claimIdOf(event.data.metadata),
          paymentId: id(event.data.payment_id),
          email: event.data.customer?.email ?? null,
        };
      case "payment.failed":
      case "payment.cancelled":
        return { type: "failed", claimId: claimIdOf(event.data.metadata) };
      case "refund.succeeded":
        return { type: "reversed", paymentId: id(event.data.payment_id), reason: "refunded" };
      case "dispute.opened":
      case "dispute.lost":
        return { type: "reversed", paymentId: id(event.data.payment_id), reason: "disputed" };
      case "dispute.won":
      case "dispute.cancelled":
        return { type: "restored", paymentId: id(event.data.payment_id) };
      default:
        return { type: "ignored", eventType: event.type };
    }
  },
};
