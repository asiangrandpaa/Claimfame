import { connection } from "next/server";
import { Suspense } from "react";
import { Board } from "@/components/Board";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { FanWarsStrip } from "@/components/FanWarsStrip";
import { getBattles, getListings } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Suspense fallback={<BoardSkeleton />}>
          <LiveBoard />
        </Suspense>
      </main>
      <Suspense fallback={<Footer />}>
        <FooterWithStats />
      </Suspense>
    </>
  );
}

// connection(): the board must be read per request (cached ~15s by getListings), never frozen into the
// prerendered page, or new listings and the midnight Today reset wouldn't show until the next payment.
async function LiveBoard() {
  await connection();
  const [listings, battles] = await Promise.all([getListings(), getBattles()]);
  return <Board listings={listings} wars={<FanWarsStrip battles={battles} listings={listings} />} />;
}

async function FooterWithStats() {
  await connection();
  const listings = await getListings();
  return <Footer revenueCents={listings.reduce((s, l) => s + l.total_cents, 0)} creators={listings.length} />;
}

/** Shown for the moment before board data arrives (usually instant from cache). */
function BoardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="grid items-center gap-7 pt-6 pb-9 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-14 lg:pt-7 lg:pb-7">
        <div>
          <div className="h-3 w-56 rounded bg-surface-2" />
          <div className="mt-6 h-14 w-64 rounded-xl bg-surface-2 sm:h-16" />
          <div className="mt-3 h-14 w-80 rounded-xl bg-surface-2 sm:h-16" />
          <div className="mt-5 h-3 w-72 rounded bg-surface-2" />
        </div>
        <div className="h-[440px] rounded-[22px] bg-surface" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
