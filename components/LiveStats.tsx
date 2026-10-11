"use client";

import { useEffect, useState } from "react";
import { fromCents } from "@/lib/format";

// Online count is simulated until realtime (Supabase Presence) is added.
export function LiveStats({ spentTodayCents }: { spentTodayCents: number | null }) {
  const [online, setOnline] = useState(214);

  useEffect(() => {
    const t = setInterval(() => {
      setOnline((n) => Math.max(120, n + Math.round((Math.random() - 0.48) * 6)));
    }, 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <p className="num flex shrink-0 items-center justify-center gap-2 text-xs whitespace-nowrap text-muted sm:pr-6">
      <span className="h-1.5 w-1.5 rounded-full bg-live shadow-[0_0_8px] shadow-live/40" aria-hidden />
      <b className="font-medium text-text">{online}</b> online
      <span className="text-faint">·</span>
      <b className="font-medium text-text">{spentTodayCents === null ? "$—" : fromCents(spentTodayCents)}</b> spent
      today
    </p>
  );
}
