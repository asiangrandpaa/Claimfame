import { supabaseAdmin } from "@/lib/supabase";

// Lets the success page wait for the webhook: returns the claim's status and, once paid, its listing.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, ctx: RouteContext<"/api/claims/[id]">) {
  const { id } = await ctx.params;
  const db = supabaseAdmin();
  if (!db || !UUID.test(id)) return Response.json({ status: "unknown" }, { status: 404 });

  const { data } = await db.from("claims").select("status, listing_id").eq("id", id).maybeSingle();
  if (!data) return Response.json({ status: "unknown" }, { status: 404 });
  return Response.json(
    { status: data.status, listingId: data.listing_id },
    { headers: { "Cache-Control": "no-store" } },
  );
}
