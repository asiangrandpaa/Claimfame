import { Suspense } from "react";
import { Board } from "@/components/Board";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getListings } from "@/lib/data";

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

async function LiveBoard() {
  return <Board listings={await getListings()} />;
}

async function FooterWithStats() {
  const listings = await getListings();
  return <Footer revenueCents={listings.reduce((s, l) => s + l.total_cents, 0)} creators={listings.length} />;
}

/** Shown for the moment before board data arrives (usually instant from cache). */
function BoardSkeleton() {
  return (
    <div className="animate-pulse pt-12 pb-14 text-center sm:pt-16" aria-hidden>
      <div className="mx-auto h-3 w-56 rounded bg-surface-2" />
      <div className="mx-auto mt-8 h-14 w-64 rounded-xl bg-surface-2 sm:h-20 sm:w-96" />
      <div className="mx-auto mt-3 h-14 w-72 rounded-xl bg-surface-2 sm:h-20 sm:w-[28rem]" />
      <div className="mx-auto mt-10 h-28 max-w-3xl rounded-2xl bg-surface" />
      <div className="mt-16 space-y-3 text-left">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
