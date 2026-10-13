"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLink2, LuMinus, LuPlus, LuShare2, LuSwords } from "react-icons/lu";
import { dollars } from "@/lib/format";
import { MAX_CHARGE, MIN_NEW, MIN_RAISE, rankFor } from "@/lib/rank";
import type { BattleSide } from "@/lib/types";
import { Avatar } from "./Avatar";
import { type ClaimSummary, ConfirmClaim } from "./ConfirmClaim";
import { PlatformIcon } from "./PlatformIcon";

type Side = BattleSide & {
  name: string;
  avatar: string;
  total: number;
  entry: { id: string; total: number; created_at: string } | null;
};

type Props = {
  title: string;
  blurb: string | null;
  a: Side;
  b: Side;
  board: { id: string; total: number; created_at: string }[];
  lead: string;
  shareA: number;
  pageUrl: string;
  others: { slug: string; title: string }[];
};

/** Black or white text, whichever reads better on a side's colour. */
function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.62 ? "#0f1113" : "#ffffff";
}

export function BattleClient({ title, blurb, a, b, board, lead, shareA, pageUrl, others }: Props) {
  // Suggest what it takes to lead: behind → overtake by $1; ahead → $1 more.
  const suggest = (me: Side, them: Side) => Math.max(me.entry ? MIN_RAISE : MIN_NEW, them.total - me.total + 1);
  const [amounts, setAmounts] = useState({ a: suggest(a, b), b: suggest(b, a) });
  const [confirm, setConfirm] = useState<{ side: Side; charge: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const back = (side: Side, charge: number) => setConfirm({ side, charge });

  const summary: ClaimSummary | null = confirm && {
    name: confirm.side.name,
    platform: confirm.side.platform,
    avatar: confirm.side.avatar,
    rank: rankFor(board, confirm.side.total + confirm.charge, confirm.side.entry ?? undefined),
    boardLabel: "All-time",
    overallRank: null,
    niche: confirm.side.niche,
    total: confirm.side.total + confirm.charge,
    charge: confirm.charge,
    isNew: !confirm.side.entry,
  };

  const checkout = async (): Promise<string | null> => {
    if (!confirm) return "Pick a side first.";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: confirm.side.platform,
          handle: confirm.side.handle,
          niche: confirm.side.niche,
          charge: confirm.charge,
        }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) return body.error ?? "Couldn't start checkout. Try again.";
      window.location.assign(body.url);
      return null;
    } catch {
      return "Couldn't reach the server. Check your connection and try again.";
    }
  };

  const shareText = `${title} fan war on claimfame 👑 ${a.label} ${dollars(a.total)} vs ${b.label} ${dollars(b.total)}. Pick a side:`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked; nothing to do.
    }
  };

  const sideCard = (side: Side, key: "a" | "b", other: Side) => {
    const amount = amounts[key];
    const min = side.entry ? MIN_RAISE : MIN_NEW;
    const set = (v: number) => setAmounts((s) => ({ ...s, [key]: Math.min(MAX_CHARGE, Math.max(min, v)) }));
    const leading = side.total > other.total;
    return (
      <div
        className="relative flex flex-col items-center rounded-2xl border bg-surface p-4 text-center sm:p-6"
        style={{ borderColor: `${side.color}55`, boxShadow: leading ? `0 0 60px -20px ${side.color}` : undefined }}
      >
        {leading && (
          <span
            className="absolute -top-3 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide"
            style={{ background: side.color, color: inkOn(side.color) }}
          >
            LEADING
          </span>
        )}
        <span className="rounded-full p-[3px]" style={{ border: `3px solid ${side.color}` }}>
          <Avatar
            src={side.avatar}
            handle={side.handle}
            size={88}
            square={side.platform === "website"}
            fallbackColor={side.color}
          />
        </span>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{side.label}</h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <PlatformIcon platform={side.platform} className="h-3.5 w-3.5" /> {side.name}
        </p>
        <p className="num mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">{dollars(side.total)}</p>
        <p className="text-xs text-muted">backed so far</p>

        <div className="mt-5 flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/25 p-1.5">
          <button
            type="button"
            onClick={() => set(amount - 1)}
            disabled={amount <= min}
            aria-label={`Less for ${side.label}`}
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20 disabled:opacity-30"
          >
            <LuMinus className="h-4 w-4" />
          </button>
          <span className="num font-display text-xl font-semibold">{dollars(amount)}</span>
          <button
            type="button"
            onClick={() => set(amount + 1)}
            aria-label={`More for ${side.label}`}
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
          >
            <LuPlus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => back(side, amount)}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-xl px-2 text-sm font-semibold whitespace-nowrap transition hover:brightness-110 active:translate-y-px sm:text-base"
          style={{ background: side.color, color: inkOn(side.color) }}
        >
          Back {side.label} · {dollars(amount)}
        </button>
      </div>
    );
  };

  return (
    <>
      <section className="pt-8 pb-4 text-center sm:pt-12">
        <p className="flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted">
          <LuSwords className="h-4 w-4 text-accent-fg" aria-hidden /> FAN WAR
        </p>
        <h1 className="mt-4 font-display text-[clamp(36px,8vw,68px)] leading-none font-semibold tracking-[-0.05em]">
          <span style={{ color: a.color }}>{a.label}</span> <span className="text-muted">vs</span>{" "}
          <span style={{ color: b.color }}>{b.label}</span>
        </h1>
        {blurb && <p className="mt-3 text-muted">{blurb}</p>}

        {/* Tug of war */}
        <div className="mx-auto mt-8 max-w-2xl">
          <div className="flex h-4 overflow-hidden rounded-full bg-surface-2">
            <div className="transition-[width] duration-700" style={{ width: `${shareA}%`, background: a.color }} />
            <div className="flex-1 transition-[width] duration-700" style={{ background: b.color }} />
          </div>
          <div className="num mt-2 flex justify-center text-xs text-muted sm:justify-between">
            <span className="hidden sm:inline">
              {a.label} {shareA}%
            </span>
            <span className="font-medium text-text">{lead}</span>
            <span className="hidden sm:inline">
              {100 - shareA}% {b.label}
            </span>
          </div>
        </div>
      </section>

      <section className="relative mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 sm:gap-6">
        {sideCard(a, "a", b)}
        {sideCard(b, "b", a)}
        <span className="absolute top-24 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-line bg-bg font-display text-sm font-bold text-muted sm:top-28">
          VS
        </span>
      </section>

      {/* Share: fan wars spread when fans recruit their side */}
      <section className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-2.5">
        <a
          href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`}
          target="_blank"
          rel="noopener"
          className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
        >
          <PlatformIcon platform="x" className="h-4 w-4" /> Post on X
        </a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`}
          target="_blank"
          rel="noopener"
          className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
        >
          <LuShare2 className="h-4 w-4" /> WhatsApp
        </a>
        <button
          type="button"
          onClick={copy}
          className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent/60"
        >
          <LuLink2 className="h-4 w-4" /> {copied ? "Copied" : "Copy link"}
        </button>
      </section>

      <p className="mx-auto mt-6 max-w-xl text-center text-xs leading-relaxed text-faint">
        Fan-made. Not affiliated with or endorsed by anyone listed. Backing a side adds to their spot on the{" "}
        <Link href="/" className="underline hover:text-accent-fg">
          board
        </Link>
        ; payments are final.
      </p>

      {others.length > 0 && (
        <section className="mx-auto mt-12 max-w-3xl">
          <h2 className="font-display text-xl font-semibold tracking-tight">More fan wars</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/vs/${o.slug}`}
                className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm transition hover:border-accent/60 hover:text-accent-fg"
              >
                <LuSwords className="h-4 w-4" aria-hidden /> {o.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      <ConfirmClaim claim={summary} onClose={() => setConfirm(null)} onConfirm={checkout} />
    </>
  );
}
