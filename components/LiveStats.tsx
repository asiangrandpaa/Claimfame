"use client";

import { useEffect, useState } from "react";
import { fromCents } from "@/lib/format";
import { SUPABASE_PUBLIC } from "@/lib/site";

/**
 * Real visitor count: every open tab joins one Supabase Realtime Presence channel, and the count is the number
 * of tabs in it. Nothing is stored. Shows "—" until connected (or if Realtime is unreachable).
 */
function useOnlineCount(): number | null {
  const [online, setOnline] = useState<number | null>(null);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    // Loaded on demand so the client library doesn't weigh down the first paint.
    import("@supabase/supabase-js").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient(SUPABASE_PUBLIC.url, SUPABASE_PUBLIC.key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const channel = supabase.channel("online", { config: { presence: { key: crypto.randomUUID() } } });
      channel
        .on("presence", { event: "sync" }, () => setOnline(Object.keys(channel.presenceState()).length))
        .subscribe((status) => {
          if (status === "SUBSCRIBED") channel.track({});
        });
      cleanup = () => {
        supabase.removeChannel(channel);
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return online;
}

export function LiveStats({ spentTodayCents }: { spentTodayCents: number | null }) {
  const online = useOnlineCount();

  return (
    <p className="num flex shrink-0 items-center justify-center gap-2 text-xs whitespace-nowrap text-muted sm:pr-6">
      <span className="h-1.5 w-1.5 rounded-full bg-live shadow-[0_0_8px] shadow-live/40" aria-hidden />
      <b className="font-medium text-text">{online === null ? "—" : online.toLocaleString("en-US")}</b> online
      <span className="text-faint">·</span>
      <b className="font-medium text-text">{spentTodayCents === null ? "$—" : fromCents(spentTodayCents)}</b> spent
      today
    </p>
  );
}
