import "server-only";
import { envKey } from "./env";
import { supabaseAdmin } from "./supabase";

// Instagram blocks profile pages for every cloud server, so creator photos come from the official
// Instagram Graph API (Business Discovery). It answers for creator and business accounts only;
// personal accounts keep the letter avatar.
//
// Setup is three env vars: IG_APP_ID, IG_APP_SECRET, and IG_ACCESS_TOKEN (a user token from the
// Graph API Explorer). Long-lived tokens expire after 60 days, so the current token lives in the
// app_tokens table and is exchanged for a fresh one every week while the site is in use.

const GRAPH = "https://graph.facebook.com/v25.0";
const TOKEN_NAME = "instagram";
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
const MEMO_MS = 10 * 60 * 1000;
const CDN = /^https:\/\/[a-z0-9.-]+\.(?:cdninstagram\.com|fbcdn\.net)\//;

type Creds = { token: string; igUserId: string };
let memo: { creds: Creds | null; at: number } | null = null;

async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${GRAPH}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  const body = (await res.json()) as T & { error?: { code?: number; message?: string } };
  if (!res.ok || body.error) {
    throw Object.assign(new Error(body.error?.message ?? `Graph API ${res.status}`), { code: body.error?.code });
  }
  return body;
}

/** Swap a short- or long-lived user token for a new 60-day one. */
async function exchange(token: string, appId: string, secret: string): Promise<string> {
  const body = await graph<{ access_token: string }>("oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: secret,
    fb_exchange_token: token,
  });
  return body.access_token;
}

/** The Instagram professional account linked to one of the token owner's Facebook Pages. */
async function findIgUser(token: string): Promise<string> {
  const body = await graph<{ data: { instagram_business_account?: { id: string } }[] }>("me/accounts", {
    fields: "instagram_business_account",
    access_token: token,
  });
  const id = body.data.find((p) => p.instagram_business_account)?.instagram_business_account?.id;
  if (!id) throw new Error("No Instagram professional account is linked to this token's Facebook Pages.");
  return id;
}

async function credentials(): Promise<Creds | null> {
  if (memo && Date.now() - memo.at < MEMO_MS) return memo.creds;
  const appId = envKey("IG_APP_ID");
  const secret = envKey("IG_APP_SECRET");
  const seed = envKey("IG_ACCESS_TOKEN");
  if (!appId || !secret || !seed) return null;

  const db = supabaseAdmin();
  const { data: row } = db
    ? await db.from("app_tokens").select("token, account_id, updated_at").eq("name", TOKEN_NAME).maybeSingle()
    : { data: null };

  let creds: Creds | null = null;
  try {
    let token = row?.token ?? seed;
    let igUserId = row?.account_id ?? null;
    const stale = !row || Date.now() - new Date(row.updated_at).getTime() > REFRESH_AFTER_MS;
    if (stale) token = await exchange(token, appId, secret);
    igUserId ??= await findIgUser(token);
    if (stale && db) {
      await db
        .from("app_tokens")
        .upsert({ name: TOKEN_NAME, token, account_id: igUserId, updated_at: new Date().toISOString() });
    }
    creds = { token, igUserId };
  } catch (e) {
    console.error("Instagram API setup failed", e);
    // A dead stored token (e.g. revoked): drop it so the next try starts again from IG_ACCESS_TOKEN.
    if (row && db) await db.from("app_tokens").delete().eq("name", TOKEN_NAME);
  }
  memo = { creds, at: Date.now() };
  return creds;
}

/**
 * Profile photo URL for an Instagram creator or business account, or null (personal account,
 * not found, or the API isn't set up). `handle` must already be validated.
 */
export async function instagramGraphPhoto(handle: string): Promise<string | null> {
  const creds = await credentials();
  if (!creds) return null;
  try {
    const body = await graph<{ business_discovery?: { profile_picture_url?: string } }>(creds.igUserId, {
      fields: `business_discovery.username(${handle}){profile_picture_url}`,
      access_token: creds.token,
    });
    const url = body.business_discovery?.profile_picture_url;
    return url && CDN.test(url) ? url : null;
  } catch (e) {
    // 190 = the token stopped working: forget it everywhere so the next request starts again from IG_ACCESS_TOKEN.
    if ((e as { code?: number }).code === 190) {
      memo = null;
      await supabaseAdmin()?.from("app_tokens").delete().eq("name", TOKEN_NAME);
    }
    return null;
  }
}
