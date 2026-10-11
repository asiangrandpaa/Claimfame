"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuLoaderCircle } from "react-icons/lu";

// After checkout, the payment provider redirects here before its webhook may have arrived.
// Poll the claim until it's paid, then show the listing's share card.

const POLL_MS = 2000;
const GIVE_UP_MS = 90_000;

export function ClaimWaiter({ claimId }: { claimId: string }) {
  const router = useRouter();
  const [state, setState] = useState<"waiting" | "failed" | "slow">("waiting");

  useEffect(() => {
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    const poll = async () => {
      try {
        const res = await fetch(`/api/claims/${claimId}`, { cache: "no-store" });
        const body = (await res.json()) as { status: string; listingId?: string };
        if (stopped) return;
        if (body.status === "paid" && body.listingId) {
          router.replace(`/success?listing=${body.listingId}`);
          return;
        }
        if (body.status === "failed" || body.status === "unknown") return setState("failed");
      } catch {
        // Network blip; keep polling.
      }
      if (Date.now() - started > GIVE_UP_MS) return setState("slow");
      timer = setTimeout(poll, POLL_MS);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [claimId, router]);

  if (state === "failed") {
    return (
      <div className="my-auto">
        <h1 className="font-display text-3xl font-semibold tracking-tight">The payment didn&apos;t go through.</h1>
        <p className="mt-2 text-sm text-muted">Nothing was charged. You can try again from the board.</p>
        <Link href="/" className="mt-6 inline-block text-sm text-accent-fg hover:underline">
          Back to the board
        </Link>
      </div>
    );
  }

  return (
    <div className="my-auto flex flex-col items-center">
      <LuLoaderCircle className="h-8 w-8 animate-spin text-accent-fg" aria-hidden />
      <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
        {state === "slow" ? "Still confirming your payment…" : "Confirming your payment…"}
      </h1>
      <p className="mt-2 max-w-xs text-sm text-muted">
        {state === "slow"
          ? "This is taking longer than usual. Your rank will appear on the board as soon as the payment confirms; you can refresh this page."
          : "This usually takes a few seconds. Don't close this page."}
      </p>
    </div>
  );
}
