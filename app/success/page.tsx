import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LuArrowLeft } from "react-icons/lu";
import { ClaimWaiter } from "@/components/ClaimWaiter";
import { Logo } from "@/components/Logo";
import { ShareCard } from "@/components/ShareCard";
import { getRankedListing } from "@/lib/data";
import { listingName } from "@/lib/platforms";

export const metadata: Metadata = { title: "You're on the board · claimfame.lol", robots: { index: false } };

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://claimfame.lol";

export default function SuccessPage({ searchParams }: PageProps<"/success">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center px-4 pt-6 pb-12 text-center">
      <div className="flex w-full items-center justify-between">
        <Logo small />
        <Link href="/" className="flex items-center gap-1.5 text-sm text-muted transition hover:text-accent-fg">
          <LuArrowLeft className="h-3.5 w-3.5" aria-hidden /> Board
        </Link>
      </div>
      <Suspense fallback={<p className="my-auto text-sm text-muted">Loading your rank…</p>}>
        <SuccessContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SuccessContent({ searchParams }: Pick<PageProps<"/success">, "searchParams">) {
  const { listing: listingParam, claim: claimParam } = await searchParams;
  // Coming back from checkout: wait for the payment to confirm, then this page reloads with ?listing=.
  if (typeof claimParam === "string" && !listingParam) return <ClaimWaiter claimId={claimParam} />;

  const id = typeof listingParam === "string" ? listingParam : "";
  const listing = id ? await getRankedListing(id) : null;

  return listing ? (
    <>
      <p className="mt-10 text-[11px] font-semibold tracking-[0.14em] text-muted">YOU&apos;RE ON THE BOARD</p>
      <h1 className="mt-3 font-display text-[clamp(36px,10vw,56px)] leading-[1.02] font-semibold tracking-[-0.05em]">
        You&apos;re <span className="text-accent-fg">#{listing.nicheRank}</span>
        <br />
        <span className="text-[0.6em] tracking-[-0.03em]">in {listing.niche}</span>
      </h1>
      <p className="mt-3 text-sm text-muted">
        and <b className="font-semibold text-accent-fg">#{listing.rank}</b> overall on claimfame.lol. Go flex a little.
      </p>
      <div className="mt-8 w-full">
        <ShareCard
          cardUrl={`/api/card/${listing.id}`}
          name={listingName(listing)}
          rank={listing.rank}
          nicheRank={listing.nicheRank}
          niche={listing.niche}
          siteUrl={SITE_URL.replace(/^https?:\/\//, "")}
        />
      </div>
      <Link
        href="/"
        className="mt-6 text-sm text-muted underline-offset-4 transition hover:text-accent-fg hover:underline"
      >
        Back to the board
      </Link>
    </>
  ) : (
    <div className="my-auto">
      <h1 className="font-display text-3xl font-semibold tracking-tight">We couldn&apos;t find that listing.</h1>
      <p className="mt-2 text-sm text-muted">If you just paid, give it a few seconds and refresh.</p>
      <Link href="/" className="mt-6 inline-block text-sm text-accent-fg hover:underline">
        Back to the board
      </Link>
    </div>
  );
}
