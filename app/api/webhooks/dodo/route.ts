import { revalidateTag } from "next/cache";
import { BOARD_TAG } from "@/lib/data";
import { parseWebhook } from "@/lib/payments";
import { supabaseAdmin } from "@/lib/supabase";

// The webhook is the single source of truth for payments. Anything that fails here returns
// 500 so the provider retries; recording is idempotent, so retries are safe.

export async function POST(req: Request) {
  const db = supabaseAdmin();
  if (!db) return new Response("Database not configured", { status: 503 });

  const raw = await req.text();
  let event;
  try {
    event = parseWebhook(raw, req.headers);
  } catch (e) {
    console.warn("webhook rejected", e);
    return new Response("Invalid signature", { status: 401 });
  }

  let error: { message: string } | null = null;
  switch (event.type) {
    case "paid":
      if (!event.claimId) break; // A payment that isn't a claim (e.g. created by hand in the dashboard).
      ({ error } = await db.rpc("record_payment", {
        p_claim_id: event.claimId,
        p_provider_payment_id: event.paymentId,
        p_email: event.email,
      }));
      break;
    case "failed":
      if (event.claimId)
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
  }

  if (error) {
    console.error("webhook processing failed", event, error);
    return new Response("Processing failed", { status: 500 });
  }
  if (event.type !== "ignored" && event.type !== "failed") revalidateTag(BOARD_TAG, { expire: 0 });
  return Response.json({ received: true });
}
