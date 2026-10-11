"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { fromCents } from "@/lib/format";
import type { TickerEvent } from "@/lib/types";
import { Logo } from "./Logo";
import { Ticker } from "./Ticker";

// Online count is simulated until step 4 (Supabase Presence).
export function Header({ spentTodayCents, events }: { spentTodayCents: number; events?: TickerEvent[] }) {
  const [online, setOnline] = useState(214);

  useEffect(() => {
    const t = setInterval(() => {
      setOnline((n) => Math.max(120, n + Math.round((Math.random() - 0.48) * 6)));
    }, 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <header className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:h-24 sm:px-6">
        <Logo />
        <Link href="/rules" className="flex items-center gap-1.5 text-sm text-muted transition hover:text-accent">
          Rules <LuArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </header>

      <div className="border-y border-line bg-[#161912]">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 py-2.5 sm:h-11 sm:flex-row sm:items-center sm:gap-0 sm:px-6 sm:py-0">
          <p className="num flex shrink-0 items-center justify-center gap-2 text-xs whitespace-nowrap text-muted sm:pr-6">
            <span className="h-1.5 w-1.5 rounded-full bg-live shadow-[0_0_8px] shadow-live/40" aria-hidden />
            <b className="font-medium text-text">{online}</b> online
            <span className="text-faint">·</span>
            <b className="font-medium text-text">{fromCents(spentTodayCents)}</b> spent today
          </p>
          {events && events.length > 0 && (
            <div className="min-w-0 flex-1 sm:border-l sm:border-line">
              <Ticker events={events} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
