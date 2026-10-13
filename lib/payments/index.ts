import "server-only";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { notifyAfterPayment } from "../notify";
import { BOARD_TAG } from "../data";
import { supabaseAdmin } from "../supabase";
import { dodoProvider } from "./dodo";
import type { PaymentEvent, PaymentProvider } from "./types";
import { whopProvider } from "./whop";

// All payment code sits behind this module. PAYMENTS_PROVIDER picks which one runs checkout;
// both webhook endpoints stay active so refunds/disputes on older payments still land.

export const providers = { dodo: dodoProvider, whop: whopProvider } as const;

export function activeProvider(): PaymentProvider {
  return process.env.PAYMENTS_PROVIDER === "whop" ? whopProvider : dodoProvider;
}

/** Apply a verified webhook event to the database. Throws so the route returns 500 and the provider retries. */
export async function applyPaymentEvent(event: PaymentEvent): Promise<void> {
  const db = supabaseAdmin();
  if (!db) throw new Error("Database not configured");

  let error: { message: string } | null = null;
  switch (event.type) {
    case "paid":
      if (!event.claimId) return; // Not a claim (e.g. a payment made by hand in the dashboard).
      {
        const { data: listingId, error: rpcError } = await db.rpc("record_payment", {
          p_claim_id: event.claimId,
          p_provider_payment_id: event.paymentId,
          p_email: event.email,
        });
        error = rpcError;
        if (!error && typeof listingId === "string") {
          const { data: claim } = await db.from("claims").select("charge_cents").eq("id", event.claimId).maybeSingle();
          const paid = {
            listingId,
            paymentId: event.paymentId,
            payerEmail: event.email,
            chargeCents: Number(claim?.charge_cents ?? 0),
          };
          // Rank emails go out after the webhook has answered, so the provider never waits on email.
          after(() => notifyAfterPayment(paid).catch((e) => console.error("Rank emails failed", e)));
        }
      }
      break;
    case "failed":
      if (!event.claimId) return;
      ({ error } = await db
        .from("claims")
        .update({ status: "failed" })
        .eq("id", event.claimId)
        .eq("status", "pending"));
      break;
    case "reversed":
      ({ error } = await db.rpc("reverse_payment", { p_provider_payment_id: event.paymentId, p_status: event.reason }));
      break;
    case "restored":
      ({ error } = await db.rpc("restore_payment", { p_provider_payment_id: event.paymentId }));
      break;
    case "ignored":
      return;
  }
  if (error) throw new Error(error.message);
  if (event.type !== "failed") revalidateTag(BOARD_TAG, { expire: 0 });
}

/** Shared webhook route body for a provider. */
export async function handleWebhook(provider: PaymentProvider, req: Request): Promise<Response> {
  if (!supabaseAdmin()) return new Response("Database not configured", { status: 503 });

  const raw = await req.text();
  let event: PaymentEvent;
  try {
    event = provider.parseWebhook(raw, req.headers);
  } catch (e) {
    console.warn(`${provider.name} webhook rejected`, e);
    return new Response("Invalid signature", { status: 401 });
  }

  try {
    await applyPaymentEvent(event);
  } catch (e) {
    console.error(`${provider.name} webhook processing failed`, event, e);
    return new Response("Processing failed", { status: 500 });
  }
  return Response.json({ received: true });
}

export type { PaymentEvent, PaymentProvider } from "./types";
