import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LuArrowRight, LuSwords } from "react-icons/lu";
import { getListings, getRecentEvents } from "@/lib/data";
import { LivePill, LiveStats } from "./LiveStats";
import { Logo } from "./Logo";
import { Ticker } from "./Ticker";

// The logo row is static; the live strip (stats + ticker) streams in with fresh data.
export function Header() {
  return (
    <>
      <header className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:h-24 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Logo />
          <LivePill />
        </div>
        <nav className="flex items-center gap-4 text-sm text-muted sm:gap-5">
          <Link href="/vs" className="flex items-center gap-1.5 font-medium text-accent-fg transition hover:text-text">
            <LuSwords className="h-4 w-4" aria-hidden /> Fan wars
          </Link>
          {/* Phones have room for two links; FAQ is in the footer. */}
          <Link href="/faq" className="hidden transition hover:text-accent-fg sm:inline">
            FAQ
          </Link>
          <Link href="/rules" className="flex items-center gap-1.5 transition hover:text-accent-fg">
            Rules <LuArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </nav>
      </header>

      <div className="border-y border-line bg-strip">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 py-2.5 sm:h-11 sm:flex-row sm:items-center sm:gap-0 sm:px-6 sm:py-0">
          <Suspense fallback={<LiveStats spentTodayCents={null} />}>
            <LiveStrip />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function LiveStrip() {
  await connection(); // Live numbers: read per request, not frozen into the prerendered page.
  const [listings, events] = await Promise.all([getListings(), getRecentEvents()]);
  const spentTodayCents = listings.reduce((s, l) => s + l.today_cents, 0);
  return (
    <>
      <LiveStats spentTodayCents={spentTodayCents} />
      {events.length > 0 && (
        <div className="min-w-0 flex-1 sm:border-l sm:border-line">
          <Ticker events={events} />
        </div>
      )}
    </>
  );
}
