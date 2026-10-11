import { Board } from "@/components/Board";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getListings, getRecentEvents } from "@/lib/data";

export default async function Home() {
  const [listings, events] = await Promise.all([getListings(), getRecentEvents()]);
  const spentTodayCents = listings.reduce((s, l) => s + l.today_cents, 0);
  const revenueCents = listings.reduce((s, l) => s + l.total_cents, 0);

  return (
    <>
      <Header spentTodayCents={spentTodayCents} events={events} />
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Board listings={listings} />
      </main>
      <Footer revenueCents={revenueCents} creators={listings.length} />
    </>
  );
}
