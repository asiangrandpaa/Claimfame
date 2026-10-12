"use client";

import { fromCents } from "@/lib/format";
import { useLiveCounts } from "@/lib/live";

const num = (n: number | null) => (n === null ? "—" : n.toLocaleString("en-US"));
const Dot = () => <span className="h-1.5 w-1.5 rounded-full bg-live shadow-[0_0_8px] shadow-live/40" aria-hidden />;

/** Beside the logo on wider screens: "● 2 online · 37 visitors today". */
export function LivePill() {
  const { online, visitors } = useLiveCounts();
  return (
    <p className="num hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs whitespace-nowrap text-muted sm:flex">
      <Dot />
      <b className="font-medium text-text">{num(online)}</b> online
      <span className="text-faint">·</span>
      <b className="font-medium text-text">{num(visitors)}</b> visitors today
    </p>
  );
}

/** The strip under the header. Phones have no room for the pill, so they get online and visitors here too. */
export function LiveStats({ spentTodayCents }: { spentTodayCents: number | null }) {
  const { online, visitors } = useLiveCounts();
  return (
    <p className="num flex shrink-0 items-center justify-center gap-2 text-xs whitespace-nowrap text-muted sm:pr-6">
      <span className="flex items-center gap-2 sm:hidden">
        <Dot />
        <b className="font-medium text-text">{num(online)}</b> online
        <span className="text-faint">·</span>
        <b className="font-medium text-text">{num(visitors)}</b> visitors
        <span className="text-faint">·</span>
      </span>
      <b className="font-medium text-text">{spentTodayCents === null ? "$—" : fromCents(spentTodayCents)}</b> spent
      today
    </p>
  );
}
