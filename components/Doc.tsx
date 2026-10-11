import Link from "next/link";
import { LuAsterisk } from "react-icons/lu";
import { getListings } from "@/lib/data";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Shared layout for text pages: Rules, Terms, Privacy, Refunds, Contact, Remove. */
export async function DocPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  updated?: string;
  children: React.ReactNode;
}) {
  const listings = await getListings();
  const spentTodayCents = listings.reduce((s, l) => s + l.today_cents, 0);

  return (
    <>
      <Header spentTodayCents={spentTodayCents} />
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <article className="mx-auto max-w-2xl pt-12 pb-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-muted">
            <LuAsterisk className="h-4 w-4 text-accent" aria-hidden /> {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold tracking-[-0.05em] text-text sm:text-6xl">
            {title}
            <span className="text-accent">.</span>
          </h1>
          {updated && <p className="mt-3 text-xs text-faint">Last updated {updated}</p>}
          {intro && <div className="mt-6 text-lg">{intro}</div>}
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-medium tracking-tight text-text">{title}</h2>
      {children}
    </section>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4">{children}</p>;
}

export function List({ children }: { children: React.ReactNode }) {
  return <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-accent/60">{children}</ul>;
}

export function A({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  return external ? (
    <a href={href} className="text-accent hover:underline">
      {children}
    </a>
  ) : (
    <Link href={href} className="text-accent hover:underline">
      {children}
    </Link>
  );
}
