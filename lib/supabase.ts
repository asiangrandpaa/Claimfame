import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { envKey } from "./env";

let admin: SupabaseClient | null | undefined;

/**
 * Server-only client using the service-role key (bypasses RLS). Returns null when the
 * database isn't configured, so local previews fall back to seed data.
 */
export function supabaseAdmin(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const url = envKey("NEXT_PUBLIC_SUPABASE_URL");
  const key = envKey("SUPABASE_SERVICE_ROLE_KEY");
  admin = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return admin;
}
