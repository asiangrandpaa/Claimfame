import { validUnsubscribe } from "@/lib/email";
import { supabaseAdmin } from "@/lib/supabase";

// One-click unsubscribe from rank emails. GET is the link in the email; POST is the
// List-Unsubscribe-Post one-click that mail apps send. The token stops anyone else unsubscribing you.

async function unsubscribe(req: Request): Promise<boolean> {
  const url = new URL(req.url);
  const email = (url.searchParams.get("e") ?? "").toLowerCase();
  const token = url.searchParams.get("t") ?? "";
  if (!email || !validUnsubscribe(email, token)) return false;
  const db = supabaseAdmin();
  if (!db) return false;
  const { error } = await db.from("email_optouts").upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  return !error;
}

const page = (ok: boolean) =>
  new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe · claimfame.lol</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1113;color:#f2f4ee;font-family:-apple-system,Segoe UI,Inter,Arial,sans-serif;text-align:center;padding:24px">
<div><p style="font-size:20px;font-weight:700">claimfame<span style="color:#d1fe17">.lol</span></p>
<h1 style="font-size:28px;margin:18px 0 8px">${ok ? "You're unsubscribed." : "That link didn't work."}</h1>
<p style="color:#8f959a">${ok ? "You won't get rank emails from claimfame.lol anymore." : "Email support@claimfame.lol and we'll take you off the list."}</p>
<p><a href="/" style="color:#d1fe17">Back to the board</a></p></div></body>`,
    { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

export async function GET(req: Request) {
  return page(await unsubscribe(req));
}

export async function POST(req: Request) {
  const ok = await unsubscribe(req);
  return new Response(ok ? "ok" : "invalid", { status: ok ? 200 : 400 });
}
