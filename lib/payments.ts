import "server-only";
import DodoPayments from "dodopayments";

// All payment-provider code lives here, so swapping providers only touches this file.

let client: DodoPayments | null | undefined;

function dodo(): DodoPayments | null {
  if (client !== undefined) return client;
  const key = process.env.DODO_PAYMENTS_API_KEY;
  client = key
    ? new DodoPayments({
        bearerToken: key,
        webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY ?? null,
        environment: process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
      })
    : null;
  return client;
}

export function paymentsConfigured(): boolean {
  return Boolean(dodo() && process.env.DODO_PRODUCT_ID);
}

/**
 * Create a hosted checkout for one claim. The product must have pay-what-you-want enabled
 * so we can set the price per claim; the buyer's email is collected on Dodo's page.
 */
export async function createCheckout(opts: {
  claimId: string;
  amountCents: number;
  returnUrl: string;
}): Promise<{ url: string; sessionId: string }> {
  const api = dodo();
  const productId = process.env.DODO_PRODUCT_ID;
  if (!api || !productId) throw new Error("Payments aren't configured.");

  const session = await api.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1, amount: opts.amountCents }],
    metadata: { claim_id: opts.claimId },
    return_url: opts.returnUrl,
  });
  if (!session.checkout_url) throw new Error("Checkout didn't return a URL.");
  return { url: session.checkout_url, sessionId: session.session_id };
}

export type PaymentEvent =
  | { type: "paid"; claimId: string | null; paymentId: string; email: string | null }
  | { type: "failed"; claimId: string | null }
  | { type: "reversed"; paymentId: string; reason: "refunded" | "disputed" }
  | { type: "restored"; paymentId: string }
  | { type: "ignored"; eventType: string };

const claimIdOf = (metadata: Record<string, unknown> | null | undefined) =>
  typeof metadata?.claim_id === "string" ? metadata.claim_id : null;

/** Verify a webhook's signature and turn it into one of the events we act on. Throws if invalid. */
export function parseWebhook(rawBody: string, headers: Headers): PaymentEvent {
  const api = dodo();
  if (!api || !process.env.DODO_PAYMENTS_WEBHOOK_KEY) throw new Error("Webhooks aren't configured.");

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
        paymentId: event.data.payment_id,
        email: event.data.customer?.email ?? null,
      };
    case "payment.failed":
    case "payment.cancelled":
      return { type: "failed", claimId: claimIdOf(event.data.metadata) };
    case "refund.succeeded":
      return { type: "reversed", paymentId: event.data.payment_id, reason: "refunded" };
    case "dispute.opened":
    case "dispute.lost":
      return { type: "reversed", paymentId: event.data.payment_id, reason: "disputed" };
    case "dispute.won":
    case "dispute.cancelled":
      return { type: "restored", paymentId: event.data.payment_id };
    default:
      return { type: "ignored", eventType: event.type };
  }
}
