// What every payment provider adapter must do. The rest of the app only talks to this.

export type CheckoutRequest = {
  claimId: string;
  amountCents: number;
  returnUrl: string;
};

/** Provider-neutral webhook outcome. Payment ids are prefixed with the provider ("dodo:pay_…"). */
export type PaymentEvent =
  | { type: "paid"; claimId: string | null; paymentId: string; email: string | null }
  | { type: "failed"; claimId: string | null }
  | { type: "reversed"; paymentId: string; reason: "refunded" | "disputed" }
  | { type: "restored"; paymentId: string }
  | { type: "ignored"; eventType: string };

export type PaymentProvider = {
  name: "dodo" | "whop";
  configured: () => boolean;
  createCheckout: (req: CheckoutRequest) => Promise<{ url: string; sessionId: string }>;
  /** Verify the signature and translate the event. Throws if the signature is invalid. */
  parseWebhook: (rawBody: string, headers: Headers) => PaymentEvent;
};

export const claimIdOf = (metadata: unknown) => {
  const value = (metadata as Record<string, unknown> | null | undefined)?.claim_id;
  return typeof value === "string" ? value : null;
};
