import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TOP_PREMIUM } from "@/lib/rank";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuCrown, LuMousePointerClick } from "react-icons/lu";
import { Avatar } from "@/components/Avatar";
import { CopyLink } from "@/components/CopyLink";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NicheIcon } from "@/components/NicheIcon";
import { PlatformIcon } from "@/components/PlatformIcon";
import { RankCardButton } from "@/components/RankCardButton";
import { TimeAgo } from "@/components/TimeAgo";
import { findListingId, getListingDetails, type ListingDetails } from "@/lib/data";
import { dollars, fromCents } from "@/lib/format";
import {
  displayHandle,
  listingName,
  listingPath,
  outboundUrl,
  PLATFORM_LABEL,
  profileUrl,
  validateHandle,
} from "@/lib/platforms";
import { SITE } from "@/lib/site";
import type { Platform } from "@/lib/types";

// A listing's public page, at /product/<site> for businesses and /<platform>/<handle> for creators
// (see listingPath). The route files under app/ only pass in which platform and raw handle were asked for.

export type ListingTarget = { platform: Platform; raw: string };

/** The listing's normalized key, or null if the address can't be a listing at all. */
function resolve({ platform, raw }: ListingTarget) {
  const parsed = validateHandle(platform, raw);
  return parsed.ok ? parsed : null;
}

export async function listingMetadata(target: ListingTarget): Promise<Metadata> {
  const key = resolve(target);
  const id = key && (await findListingId(key.platform, key.handle));
  const details = id ? await getListingDetails(id) : null;
  if (!key || !details) return { title: "Not on the board yet · claimfame.lol" };
  const { listing, niche } = details;
  const name = listingName(listing);
  const title = `${name} · #${niche.rank} in ${listing.niche} · claimfame.lol`;
  const description = `${name} is #${niche.rank} in ${listing.niche} on claimfame.lol${listing.complimentary ? " (complimentary listing)" : `, with ${fromCents(listing.total_cents)} paid`}.`;
  // Shared links preview the listing itself, not the site-wide title from the layout.
  return {
    title,
    description,
    alternates: { canonical: listingPath(listing) },
    openGraph: { title, description, siteName: "claimfame.lol", type: "website" },
  };
}

export function ListingPage({ target }: { target: Promise<ListingTarget> }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 pt-8 sm:px-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
          <Details target={target} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Details({ target }: { target: Promise<ListingTarget> }) {
  const asked = await target;
  const key = resolve(asked);
  if (!key) notFound();
  // One address per listing: /x/AxelMtn5 → /x/axelmtn5.
  if (asked.raw !== key.handle) permanentRedirect(listingPath(key));

  await connection(); // Ranks and clicks change constantly: read per request.
  const id = await findListingId(key.platform, key.handle);
  const details = id ? await getListingDetails(id) : null;
  if (!details) {
    const name = displayHandle(key.platform, key.handle);
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight break-words">
          {name} isn&apos;t on the board yet.
        </h1>
        <p className="mt-2 text-sm text-muted">Be the one who puts it there.</p>
        <Link
          href={`/?link=${encodeURIComponent(profileUrl(key.platform, key.handle))}`}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
        >
          Claim a spot for {name} <LuArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }
  return <DetailsView details={details} />;
}

function DetailsView({ details }: { details: ListingDetails }) {
  const { listing, overall, niche, today, priceToTake, neighbors } = details;
  const name = listingName(listing);
  const business = listing.platform === "website";
  const link = listing.profile_url.replace(/^https:\/\//, "");
  const first = niche.rank === 1;
  const nicheHref = `/?niche=${encodeURIComponent(listing.niche)}`;

  return (
    <>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="flex items-center gap-1 transition hover:text-accent-fg">
          <LuArrowLeft className="h-3.5 w-3.5" aria-hidden /> The board
        </Link>
        <span className="text-faint">/</span>
        <Link href={nicheHref} className="transition hover:text-accent-fg">
          {listing.niche}
        </Link>
      </nav>

      {/* Header card */}
      <section
        className={`relative mt-4 rounded-2xl border p-5 sm:p-7 ${
          first
            ? "border-lead-line bg-gradient-to-br from-lead-from to-surface shadow-[inset_3px_0_0_var(--accent)]"
            : "border-card-line bg-surface"
        }`}
      >
        <span
          className="absolute -top-px left-6 h-0.5 w-1/2 bg-gradient-to-r from-accent/70 to-transparent"
          aria-hidden
        />
        <div className="flex items-start gap-4 sm:gap-5">
          <span className={`shrink-0 ${first && !business ? "rounded-full border-2 border-accent p-[3px]" : ""}`}>
            <Avatar src={listing.avatar_url} handle={listing.handle} size={72} square={business} />
          </span>
          <div className="min-w-0 flex-1">
            {first && (
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-accent-fg">
                <LuCrown className="h-3.5 w-3.5" aria-hidden /> #1 IN {listing.niche.toUpperCase()}
              </p>
            )}
            <h1 className="font-display text-[clamp(24px,6vw,34px)] leading-tight font-semibold tracking-[-0.03em] break-words">
              {name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
              <span className="flex items-center gap-1.5 text-text">
                <NicheIcon niche={listing.niche} className="h-3.5 w-3.5" /> {listing.niche}
              </span>
              <span className="text-faint">·</span>
              <span className="flex items-center gap-1.5">
                <PlatformIcon platform={listing.platform} className="h-3.5 w-3.5" />
                {business ? link : `${listingName(listing)} on ${PLATFORM_LABEL[listing.platform]}`}
              </span>
            </p>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <p className="num font-display text-3xl font-semibold tracking-tight text-accent-fg">
              {fromCents(listing.total_cents)}
            </p>
            <p className="text-xs text-muted">{listing.complimentary ? "complimentary" : "paid all-time"}</p>
          </div>
        </div>

        {listing.description && <p className="mt-5 text-[15px] leading-relaxed text-text/85">{listing.description}</p>}

        <dl className="mt-5 grid grid-cols-3 gap-2 text-sm sm:hidden">
          <Fact label={listing.complimentary ? "Free" : "Paid"} value={fromCents(listing.total_cents)} accent />
          <Fact label="Clicks" value={listing.clicks.toLocaleString("en-US")} />
          <Fact label="Listed" value={<TimeAgo iso={listing.created_at} fallback="—" />} />
        </dl>
        <p className="mt-5 hidden flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted sm:flex">
          <span className="flex items-center gap-1.5">
            <LuMousePointerClick className="h-3.5 w-3.5" aria-hidden />
            <b className="font-medium text-text">{listing.clicks.toLocaleString("en-US")}</b> clicks
          </span>
          <span>
            Listed <TimeAgo iso={listing.created_at} />
          </span>
          <span>
            Last claimed <TimeAgo iso={listing.last_claimed_at} />
          </span>
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href={`/go/${listing.id}`}
            target="_blank"
            rel="noopener"
            className="flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
          >
            Visit {business ? "site" : "profile"} <LuArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <CopyLink
            value={outboundUrl(listing.profile_url)}
            className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
          />
          <RankCardButton
            listingId={listing.id}
            name={name}
            rank={overall.rank}
            nicheRank={niche.rank}
            niche={listing.niche}
            pageUrl={`${SITE.url}${listingPath(listing)}`}
            className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
          />
        </div>
      </section>

      {/* Ranks */}
      <section className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <RankTile
          label={`In ${listing.niche}`}
          rank={niche.rank}
          hint={`of ${niche.of} in category`}
          href={nicheHref}
          cta="Category board"
          highlight={first}
        />
        <RankTile label="Overall" rank={overall.rank} hint={`of ${overall.of} overall`} href="/" cta="Full board" />
        {today ? (
          <RankTile
            label="Today"
            rank={today.rank}
            hint={`of ${today.of} today`}
            href="/?tab=today"
            cta="Today's board"
          />
        ) : (
          <div className="min-w-0 rounded-2xl border border-dashed border-line p-3 sm:p-4">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted">TODAY</p>
            <p className="mt-1 font-display text-2xl font-semibold text-faint">—</p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted sm:text-xs">Nothing paid since midnight UTC.</p>
          </div>
        )}
      </section>

      {/* Take the spot */}
      <section className="mt-4 flex flex-col gap-4 rounded-2xl border border-card-line bg-strip p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-semibold tracking-tight">
            Want #{niche.rank} in {listing.niche}?
          </p>
          <p className="mt-1 text-sm text-muted">
            Put your own profile or site here for{" "}
            <b className="num font-semibold text-accent-fg">{dollars(priceToTake)}</b>.
            {niche.rank === 1 ? ` Taking #1 needs $${TOP_PREMIUM} more than the current leader.` : ""}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href={`${nicheHref}&take=${niche.rank}`}
            className="flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
          >
            Take this spot <LuArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href={`/?link=${encodeURIComponent(listing.profile_url)}`}
            className="flex h-11 items-center rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
          >
            It&apos;s mine, raise it
          </Link>
        </div>
      </section>

      {/* Questions */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold tracking-tight">The short version</h2>
        <dl className="mt-4 space-y-5 text-[15px] leading-relaxed">
          <div>
            <dt className="font-medium text-text">Where does {name} rank?</dt>
            <dd className="mt-1 text-muted">
              #{niche.rank} of {niche.of} in {listing.niche}, and #{overall.rank} of {overall.of} across the whole board
              {listing.complimentary
                ? `, as a complimentary listing at ${fromCents(listing.total_cents)}.`
                : `, with ${fromCents(listing.total_cents)} paid in total.`}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-text">Did it climb today?</dt>
            <dd className="mt-1 text-muted">
              {today
                ? `Yes. ${fromCents(listing.today_cents)} was added since midnight UTC, which puts it #${today.rank} on today's board.`
                : "Not yet. Nothing has been paid for it since midnight UTC, so it isn't on today's board."}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-text">What does it take to beat it?</dt>
            <dd className="mt-1 text-muted">
              {dollars(priceToTake)} in total puts a new listing at #{niche.rank} in {listing.niche}. Ranks only move
              when someone pays; there&apos;s no algorithm. See the{" "}
              <Link href="/rules" className="text-accent-fg hover:underline">
                rules
              </Link>
              .
            </dd>
          </div>
        </dl>
      </section>

      {/* More in this category */}
      {neighbors.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">More in {listing.niche}</h2>
            <Link href={nicheHref} className="flex items-center text-sm text-accent-fg">
              See all <LuArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <ol className="mt-3 overflow-hidden rounded-2xl border border-line">
            {neighbors.map((r) => (
              <li key={r.id} className="border-b border-line last:border-b-0">
                <Link href={listingPath(r)} className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface">
                  <span className="num w-7 font-display text-sm text-faint">{String(r.rank).padStart(2, "0")}</span>
                  <Avatar src={r.avatar_url} handle={r.handle} size={34} square={r.platform === "website"} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{listingName(r)}</span>
                  <span className="num font-display text-sm font-medium text-accent-fg">{dollars(r.total)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function Fact({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-bg px-3 py-2">
      <dt className="text-[10px] font-semibold tracking-[0.12em] text-muted">{label.toUpperCase()}</dt>
      <dd className={`num mt-0.5 font-display font-semibold ${accent ? "text-accent-fg" : "text-text"}`}>{value}</dd>
    </div>
  );
}

function RankTile({
  label,
  rank,
  hint,
  href,
  cta,
  highlight,
}: {
  label: string;
  rank: number;
  hint: string;
  href: string;
  cta: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group min-w-0 rounded-2xl border p-3 transition sm:p-4 ${
        highlight ? "border-lead-line bg-top" : "border-line bg-surface hover:border-soft-line"
      }`}
    >
      <p className="truncate text-[10px] font-semibold tracking-[0.14em] text-muted">{label.toUpperCase()}</p>
      <p
        className={`num mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl ${highlight ? "text-accent-fg" : ""}`}
      >
        #{rank}
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-muted sm:text-xs">{hint}</p>
      <p className="mt-3 hidden items-center text-xs text-accent-fg sm:flex">
        {cta} <LuArrowRight className="ml-1 h-3 w-3 transition group-hover:translate-x-0.5" aria-hidden />
      </p>
    </Link>
  );
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Wires a route segment (e.g. app/x/[handle]) to the listing page for one platform. */
export function listingRoute<P>(platform: Platform, rawOf: (params: P) => string) {
  const target = (params: Promise<P>) => params.then((p) => ({ platform, raw: safeDecode(rawOf(p)) }));
  return {
    generateMetadata: async ({ params }: { params: Promise<P> }) => listingMetadata(await target(params)),
    Page: function ListingRoutePage({ params }: { params: Promise<P> }) {
      return <ListingPage target={target(params)} />;
    },
  };
}
