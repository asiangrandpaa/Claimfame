import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LuArrowRight, LuSwords } from "react-icons/lu";
import { Avatar } from "@/components/Avatar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { battleState, leadLine, shareOfA } from "@/lib/battles";
import { getBattles, getListings } from "@/lib/data";
import { dollars } from "@/lib/format";

export const metadata: Metadata = {
  title: "Fan wars · claimfame.lol",
  description:
    "Head-to-head fan wars on claimfame.lol. Back your side from $1: Messi vs Ronaldo, Virat vs Rohit and more.",
};

export default function FanWarsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <section className="pt-10 text-center sm:pt-14">
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted">
            <LuSwords className="h-4 w-4 text-accent-fg" aria-hidden /> FAN WARS
          </p>
          <h1 className="mt-4 font-display text-[clamp(40px,8vw,68px)] leading-none font-semibold tracking-[-0.05em]">
            Pick a side<span className="text-accent-fg">.</span>
          </h1>
          <p className="mt-3 text-muted">Every dollar counts for your side. From $1.</p>
        </section>
        <Suspense fallback={<div className="mt-10 h-80 animate-pulse rounded-2xl bg-surface" />}>
          <WarList />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function WarList() {
  await connection(); // Live totals: read per request (cached ~15s), not frozen into the page.
  const [battles, listings] = await Promise.all([getBattles(), getListings()]);
  return (
    <div className="mt-10 grid gap-3 sm:grid-cols-2">
      {battles.map((battle) => {
        const { a, b } = battleState(battle, listings);
        const share = shareOfA(a, b);
        return (
          <Link
            key={battle.slug}
            href={`/vs/${battle.slug}`}
            className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-soft-line"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Avatar src={a.avatar} handle={a.handle} size={40} fallbackColor={a.color} />
                <span className="font-display text-xs font-bold text-muted">VS</span>
                <Avatar src={b.avatar} handle={b.handle} size={40} fallbackColor={b.color} />
              </div>
              <LuArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent-fg" />
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold tracking-tight">{battle.title}</h2>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface-2">
              <div style={{ width: `${share}%`, background: a.color }} />
              <div className="flex-1" style={{ background: b.color }} />
            </div>
            <p className="num mt-2 flex justify-between text-xs text-muted">
              <span>
                {a.label} {dollars(a.total)}
              </span>
              <span>
                {dollars(b.total)} {b.label}
              </span>
            </p>
            <p className="mt-2 text-xs text-text/80">{leadLine(a, b)}</p>
          </Link>
        );
      })}
    </div>
  );
}
