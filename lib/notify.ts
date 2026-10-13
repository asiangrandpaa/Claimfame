import "server-only";
import { emailEnabled, emailHtml, escapeHtml as esc, sendEmail } from "./email";
import { dollars } from "./format";
import { listingName, listingPath } from "./platforms";
import { priceForRank, sortEntries } from "./rank";
import { SITE } from "./site";
import { supabaseAdmin } from "./supabase";
import type { Platform } from "./types";

// Rank emails, sent after a payment is recorded (from the webhook, after the response):
//  1. the payer: their new rank and what it takes to reach #1 (or the top 3)
//  2. listings this payment passed: "X just passed you", with the price to take their spot back
// Each email is sent at most once (email_log.key), unsubscribed addresses are skipped, and a
// listing gets at most one "passed" email per OUTBID_COOLDOWN.

const OUTBID_COOLDOWN_MS = 12 * 60 * 60 * 1000;
const MAX_OUTBID_EMAILS = 5;

type Row = {
  id: string;
  platform: Platform;
  handle: string;
  title: string | null;
  profile_url: string;
  total_cents: number;
  created_at: string;
};
type Entry = { id: string; total: number; created_at: string; row: Row };

type Db = NonNullable<ReturnType<typeof supabaseAdmin>>;

/** Records the send first; false if this exact email was already sent (a retried webhook). */
async function claimSend(db: Db, key: string, listingId: string, kind: string, email: string) {
  const { data } = await db
    .from("email_log")
    .upsert({ key, listing_id: listingId, kind, email }, { onConflict: "key", ignoreDuplicates: true })
    .select("key");
  return (data?.length ?? 0) > 0;
}

async function optedOut(db: Db, email: string) {
  const { data } = await db.from("email_optouts").select("email").eq("email", email.toLowerCase()).maybeSingle();
  return Boolean(data);
}

/** Link that opens the claim box filled in for this listing, optionally aiming at a rank. */
const raiseUrl = (row: Row, rank?: number) =>
  `${SITE.url}/?link=${encodeURIComponent(row.profile_url)}${rank ? `&take=${rank}` : ""}`;

/** The visible board, best first. */
async function loadBoard(db: Db): Promise<Entry[]> {
  const { data } = await db
    .from("listings")
    .select("id, platform, handle, title, profile_url, total_cents, created_at")
    .eq("hidden", false)
    .gt("total_cents", 0);
  return sortEntries(
    ((data ?? []) as Row[]).map((row) => ({
      id: row.id,
      total: Math.round(Number(row.total_cents) / 100),
      created_at: row.created_at,
      row,
    })),
  );
}

/** "You're #N, #1 is $X away" (or "you're #1"), sent once per key to an address that hasn't opted out. */
async function sendRankEmail(db: Db, sorted: Entry[], listingId: string, to: string, key: string) {
  const myIndex = sorted.findIndex((e) => e.id === listingId);
  if (myIndex < 0 || (await optedOut(db, to)) || !(await claimSend(db, key, listingId, "upsell", to))) return;
  const me = sorted[myIndex];
  const myName = listingName(me.row);
  const rank = myIndex + 1;
  const card = { src: `${SITE.url}/api/card/${me.id}`, alt: `${myName}'s rank card` };
  const page = `${SITE.url}${listingPath(me.row)}`;
  if (rank === 1) {
    await sendEmail(
      to,
      `${myName} is #1 on claimfame.lol 👑`,
      emailHtml({
        to,
        eyebrow: "YOU TOOK THE TOP SPOT",
        title: `<span style="color:#d1fe17">#1</span> out of ${sorted.length}`,
        body: `${esc(myName)} is #1 on the board. Anyone can take it for $1 more, so share your rank card and let people know.`,
        buttons: [{ label: "Share your rank card", href: page, primary: true }],
        image: card,
      }),
      `${myName} is #1 out of ${sorted.length} on claimfame.lol. Share it: ${page}`,
    );
    return;
  }
  const toTop = priceForRank(sorted, 1, me) - me.total;
  const toTop3 = rank > 3 ? priceForRank(sorted, 3, me) - me.total : null;
  await sendEmail(
    to,
    `${myName} is #${rank} on claimfame.lol. #1 is ${dollars(toTop)} away`,
    emailHtml({
      to,
      eyebrow: "YOU'RE ON THE BOARD",
      title: `<span style="color:#d1fe17">#${rank}</span> out of ${sorted.length}`,
      body:
        `${esc(myName)} is live at #${rank}. Taking <b>#1</b> costs <b>${dollars(toTop)} more</b>` +
        (toTop3 !== null ? `, and the <b>top 3</b> is <b>${dollars(toTop3)} more</b>` : "") +
        `. Checkout only ever charges the difference.`,
      buttons: [
        { label: `Take #1 for ${dollars(toTop)} more`, href: raiseUrl(me.row), primary: true },
        ...(toTop3 !== null ? [{ label: `Top 3 for ${dollars(toTop3)} more`, href: raiseUrl(me.row, 3) }] : []),
      ],
      image: card,
    }),
    `${myName} is #${rank} of ${sorted.length} on claimfame.lol. #1 costs ${dollars(toTop)} more: ${raiseUrl(me.row)}`,
  );
}

/**
 * Sends the rank emails queued by hand in email_queue (e.g. for payments made before rank emails
 * existed) and clears them. Only queued rows are sent, and each still sends at most once.
 */
export async function sendQueuedRankEmails(): Promise<number> {
  const db = supabaseAdmin();
  if (!db || !emailEnabled()) return 0;
  const { data: rows } = await db.from("email_queue").select("id, listing_id, payment_id, to_email").limit(20);
  if (!rows?.length) return 0;
  const sorted = await loadBoard(db);
  for (const r of rows) {
    await sendRankEmail(db, sorted, r.listing_id, r.to_email, `upsell:${r.payment_id}`);
    await db.from("email_queue").delete().eq("id", r.id);
  }
  return rows.length;
}

export async function notifyAfterPayment({
  listingId,
  paymentId,
  payerEmail,
  chargeCents,
}: {
  listingId: string;
  paymentId: string;
  payerEmail: string | null;
  chargeCents: number;
}): Promise<void> {
  const db = supabaseAdmin();
  if (!db || !emailEnabled()) return;

  const sorted = await loadBoard(db);
  const myIndex = sorted.findIndex((e) => e.id === listingId);
  if (myIndex < 0) return;
  const me = sorted[myIndex];
  const myName = listingName(me.row);

  // 1. The payer: where they landed and what the next step costs.
  if (payerEmail) await sendRankEmail(db, sorted, listingId, payerEmail, `upsell:${paymentId}`);

  // 2. Everyone this payment passed (they were above before, and are below now).
  const oldTotal = me.total - Math.round(chargeCents / 100);
  const passed = sorted
    .slice(myIndex + 1)
    .filter((e) => e.total > oldTotal || (e.total === oldTotal && e.created_at < me.created_at))
    .slice(0, MAX_OUTBID_EMAILS);
  for (const them of passed) {
    const { data: last } = await db
      .from("payments")
      .select("payer_email")
      .eq("listing_id", them.id)
      .neq("provider", "owner")
      .not("payer_email", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const to = last?.payer_email as string | undefined;
    if (!to || to.toLowerCase() === payerEmail?.toLowerCase() || (await optedOut(db, to))) continue;

    const { data: recent } = await db
      .from("email_log")
      .select("sent_at")
      .eq("listing_id", them.id)
      .eq("kind", "outbid")
      .gte("sent_at", new Date(Date.now() - OUTBID_COOLDOWN_MS).toISOString())
      .limit(1);
    if (recent?.length) continue;
    if (!(await claimSend(db, `outbid:${paymentId}:${them.id}`, them.id, "outbid", to))) continue;

    const theirName = listingName(them.row);
    const nowRank = sorted.indexOf(them) + 1;
    const back = nowRank - 1;
    const price = priceForRank(sorted, back, them) - them.total;
    await sendEmail(
      to,
      `${myName} just passed ${theirName} on claimfame.lol`,
      emailHtml({
        to,
        eyebrow: "YOU'VE BEEN PASSED",
        title: `${esc(theirName)} is now <span style="color:#d1fe17">#${nowRank}</span>`,
        body: `${esc(myName)} just paid to move above you. Take back <b>#${back}</b> for <b>${dollars(price)} more</b>. Checkout only charges the difference.`,
        buttons: [
          { label: `Take back #${back} for ${dollars(price)}`, href: raiseUrl(them.row, back), primary: true },
          { label: "See the board", href: SITE.url },
        ],
      }),
      `${myName} just passed ${theirName} on claimfame.lol. You're #${nowRank}. Take back #${back} for ${dollars(price)} more: ${raiseUrl(them.row, back)}`,
    );
  }
}
