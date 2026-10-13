import { sendQueuedRankEmails } from "@/lib/notify";

// Sends whatever rank emails were queued by hand in the email_queue table. Safe to call by anyone:
// it only sends queued rows, and each of those at most once.
export async function POST() {
  const sent = await sendQueuedRankEmails();
  return Response.json({ sent });
}
