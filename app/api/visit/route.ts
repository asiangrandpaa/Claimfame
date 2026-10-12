import { supabaseAdmin } from "@/lib/supabase";

// "Visitors today" counter. The browser POSTs once per UTC day (it remembers that it already did, see
// lib/live.ts) and GETs the total otherwise. Bots are read-only so crawlers don't inflate the number.

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|embedly|headless/i;
const today = () => new Date().toISOString().slice(0, 10);
const json = (visitors: number | null) => Response.json({ visitors }, { headers: { "Cache-Control": "no-store" } });

async function current(): Promise<number | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data } = await db.from("daily_visits").select("visitors").eq("day", today()).maybeSingle();
  return data?.visitors ?? 0;
}

export async function GET() {
  return json(await current());
}

export async function POST(req: Request) {
  const db = supabaseAdmin();
  if (!db) return json(null);
  if (BOT.test(req.headers.get("user-agent") ?? "")) return json(await current());
  const { data, error } = await db.rpc("record_visit");
  return json(error ? await current() : (data as number));
}
