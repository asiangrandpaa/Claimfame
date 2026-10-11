"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

/** "3 days ago", computed in the browser so the server render stays static. */
export function TimeAgo({ iso, fallback = "" }: { iso: string; fallback?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);
  return <span suppressHydrationWarning>{now === null ? fallback : timeAgo(iso, now)}</span>;
}
