import { paymentBoards } from "@/lib/boards";
import { getListings } from "@/lib/data";
import { isNiche } from "@/lib/niches";
import { activeProvider } from "@/lib/payments";
import { avatarUrl, PLATFORMS, profileUrl, validateHandle } from "@/lib/platforms";
import { chargeAllowed, MAX_CHARGE, MIN_NEW, MIN_RAISE, TOP_PREMIUM } from "@/lib/rank";
import { SITE } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase";
import type { Platform } from "@/lib/types";

// Validates a claim against the current boards (never trusting the browser's numbers),
// records it, and returns a hosted checkout URL.

const fail = (message: string, status = 400) => Response.json({ error: message }, { status });

export async function POST(req: Request) {
  const db = supabaseAdmin();
  const provider = activeProvider();
  if (!db || !provider.configured()) return fail("Checkout isn't open yet. Try again soon.", 503);

  let body: { platform?: unknown; handle?: unknown; niche?: unknown; charge?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  if (typeof body.platform !== "string" || !PLATFORMS.includes(body.platform as Platform)) {
    return fail("Pick Instagram, YouTube, TikTok or X.");
  }
  const parsed = validateHandle(body.platform as Platform, String(body.handle ?? ""));
  if (!parsed.ok) return fail(parsed.needsPlatform ? "Pick a platform." : parsed.error);

  const charge = Number(body.charge);
  if (!Number.isInteger(charge) || charge > MAX_CHARGE) return fail("Amounts are whole dollars.");

  const listings = await getListings();
  const existing = listings.find((l) => l.platform === parsed.platform && l.handle === parsed.handle);
  const niche = existing?.niche ?? (typeof body.niche === "string" && isNiche(body.niche) ? body.niche : null);
  if (!niche) return fail("Choose a niche.");

  if (charge < (existing ? MIN_RAISE : MIN_NEW)) {
    return fail(existing ? "Add at least $1." : `Pay at least $${MIN_NEW} to claim a spot.`);
  }
  if (!chargeAllowed(paymentBoards(listings, existing, niche), charge)) {
    return fail(
      `Taking #1 costs at least $${TOP_PREMIUM} more than the current #1. Refresh and pick a new amount.`,
      409,
    );
  }

  const { data: claim, error } = await db
    .from("claims")
    .insert({
      platform: parsed.platform,
      handle: parsed.handle,
      niche,
      profile_url: profileUrl(parsed.platform, parsed.handle),
      avatar_url: avatarUrl(parsed.platform, parsed.handle),
      charge_cents: charge * 100,
    })
    .select("id")
    .single();
  if (error || !claim) return fail("Couldn't start checkout. Try again.", 500);

  try {
    const { url, sessionId } = await provider.createCheckout({
      claimId: claim.id,
      amountCents: charge * 100,
      returnUrl: `${SITE.url}/success?claim=${claim.id}`,
    });
    await db.from("claims").update({ provider_session_id: sessionId }).eq("id", claim.id);
    return Response.json({ url });
  } catch (e) {
    console.error(`${provider.name} checkout failed`, e);
    return fail("Couldn't reach the payment provider. Try again.", 502);
  }
}
