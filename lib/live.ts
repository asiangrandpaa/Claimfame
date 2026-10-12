"use client";

import { useSyncExternalStore } from "react";
import { SUPABASE_PUBLIC } from "./site";

// Live header numbers, shared by every component that shows them so a tab joins the "online" channel
// once and counts its visit once, however many places render the numbers.
//
// - online: tabs currently in a Supabase Realtime Presence channel (random key, nothing stored).
// - visitors: today's total from /api/visit. Each browser adds itself once per UTC day; it only
//   remembers the date it last counted (localStorage), no ID.

type Counts = { online: number | null; visitors: number | null };

let counts: Counts = { online: null, visitors: null };
const listeners = new Set<() => void>();
let started = false;

const set = (patch: Partial<Counts>) => {
  counts = { ...counts, ...patch };
  listeners.forEach((l) => l());
};

function start() {
  if (started) return;
  started = true;

  // Loaded on demand so the realtime client doesn't weigh down the first paint.
  import("@supabase/supabase-js").then(({ createClient }) => {
    const supabase = createClient(SUPABASE_PUBLIC.url, SUPABASE_PUBLIC.key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const channel = supabase.channel("online", { config: { presence: { key: crypto.randomUUID() } } });
    channel
      .on("presence", { event: "sync" }, () => set({ online: Object.keys(channel.presenceState()).length }))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") channel.track({});
      });
  });

  const day = new Date().toISOString().slice(0, 10);
  let counted = false;
  try {
    counted = localStorage.getItem("cf-visit-day") === day;
  } catch {
    // Storage blocked: count this visit (worst case a private-window revisit counts twice).
  }
  fetch("/api/visit", { method: counted ? "GET" : "POST", cache: "no-store" })
    .then((r) => r.json() as Promise<{ visitors: number | null }>)
    .then(({ visitors }) => {
      set({ visitors });
      if (!counted && visitors !== null) {
        try {
          localStorage.setItem("cf-visit-day", day);
        } catch {
          // Nothing to do.
        }
      }
    })
    .catch(() => {});
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  start();
  return () => listeners.delete(cb);
};
const SERVER: Counts = { online: null, visitors: null };

export function useLiveCounts(): Counts {
  return useSyncExternalStore(
    subscribe,
    () => counts,
    () => SERVER,
  );
}
