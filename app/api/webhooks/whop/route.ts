import { handleWebhook, providers } from "@/lib/payments";

// The webhook is the single source of truth for payments; see lib/payments.
export async function POST(req: Request) {
  return handleWebhook(providers.whop, req);
}
