import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BattleClient } from "@/components/BattleClient";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { battleState, leadLine, shareOfA } from "@/lib/battles";
import { getBattles, getListings } from "@/lib/data";
import { dollars } from "@/lib/format";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/vs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const battle = (await getBattles()).find((x) => x.slug === slug);
  if (!battle) return { title: "Fan war not found · claimfame.lol" };
  const { a, b } = battleState(battle, await getListings());
  const title = `${battle.title} · Fan war · claimfame.lol`;
  const description = `${a.label} ${dollars(a.total)} vs ${b.label} ${dollars(b.total)}. ${leadLine(a, b)} Back your side from $1.`;
  return { title, description, openGraph: { title, description, siteName: "claimfame.lol", type: "website" } };
}

export default function BattlePage({ params }: PageProps<"/vs/[slug]">) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <Suspense fallback={<div className="mt-10 h-[520px] animate-pulse rounded-2xl bg-surface" />}>
          <Battle params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Battle({ params }: Pick<PageProps<"/vs/[slug]">, "params">) {
  const { slug } = await params;
  await connection(); // Live totals: read per request (cached ~15s), not frozen into the page.
  const [battles, listings] = await Promise.all([getBattles(), getListings()]);
  const battle = battles.find((x) => x.slug === slug);
  if (!battle) notFound();
  const state = battleState(battle, listings);
  return (
    <BattleClient
      title={battle.title}
      blurb={battle.blurb}
      a={state.a}
      b={state.b}
      board={state.board}
      lead={leadLine(state.a, state.b)}
      shareA={shareOfA(state.a, state.b)}
      pageUrl={`${SITE.url}/vs/${battle.slug}`}
      others={battles.filter((x) => x.slug !== slug).map((x) => ({ slug: x.slug, title: x.title }))}
    />
  );
}
