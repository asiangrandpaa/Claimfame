"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight, LuCircleAlert, LuLoaderCircle, LuX } from "react-icons/lu";
import { dollars } from "@/lib/format";
import type { Platform } from "@/lib/types";
import { Avatar } from "./Avatar";
import { PlatformIcon } from "./PlatformIcon";

export type ClaimSummary = {
  /** "@handle" for creators, the name or domain for businesses. */
  name: string;
  platform: Platform;
  avatar: string | null;
  rank: number;
  /** e.g. "All-time", "Today · Gaming & Streaming". */
  boardLabel: string;
  /** Overall all-time rank, shown when the claim is on a niche or Today board. */
  overallRank: number | null;
  niche: string;
  total: number;
  charge: number;
  isNew: boolean;
};

/** "Confirm this rank" step between Claim rank and checkout. */
export function ConfirmClaim({
  claim,
  onClose,
  onConfirm,
}: {
  claim: ClaimSummary | null;
  onClose: () => void;
  /** Starts checkout; resolves to an error message, or null when it's redirecting. */
  onConfirm: () => Promise<string | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    const message = await onConfirm();
    // On success the page is navigating away to checkout, so stay busy.
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (claim && !dialog.open) dialog.showModal();
    if (!claim && dialog.open) dialog.close();
  }, [claim]);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setAgreed(false);
        setBusy(false);
        setError(null);
        onClose();
      }}
      // Clicking the dimmed backdrop (the dialog element itself) closes it.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto w-[min(440px,calc(100%-32px))] rounded-2xl border border-card-line bg-surface p-0 text-text shadow-[0_24px_120px_#000a] backdrop:bg-backdrop/75 backdrop:backdrop-blur-sm"
    >
      {claim && (
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              {/* Focus the title on open, not the close button, so nothing looks pre-selected. */}
              <h2 tabIndex={-1} autoFocus className="font-display text-2xl font-semibold tracking-tight outline-none">
                Confirm this rank
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Check the rank and price, then agree to the Terms of Service to continue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-text"
            >
              <LuX className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Who */}
          <div className="mt-5 flex items-center gap-3">
            <Avatar src={claim.avatar} handle={claim.name} size={40} square={claim.platform === "website"} />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-semibold">
                <span className="truncate">{claim.name}</span>
                <PlatformIcon platform={claim.platform} className="h-3.5 w-3.5 shrink-0 text-muted" />
              </p>
              <p className="truncate text-xs text-muted">
                {claim.niche} · {claim.isNew ? "new listing" : "already listed"}
              </p>
            </div>
          </div>

          {/* Rank + price */}
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-line bg-bg p-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-muted">RANK</p>
              <p className="num mt-1 font-display text-3xl font-semibold tracking-tight text-accent-fg">#{claim.rank}</p>
              <p className="mt-0.5 text-xs text-muted">{claim.boardLabel}</p>
              {claim.overallRank !== null && (
                <p className="num mt-0.5 text-xs text-muted">#{claim.overallRank} overall</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-muted">PRICE</p>
              <p className="num mt-1 font-display text-3xl font-semibold tracking-tight">{dollars(claim.charge)}</p>
              <p className="mt-0.5 text-xs text-muted">Due now</p>
              {!claim.isNew && <p className="num mt-0.5 text-xs text-muted">New total {dollars(claim.total)}</p>}
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            A listing at that rank on the public board. It goes live when payment confirms. Someone else can claim a
            higher rank, and payments are final.
          </p>

          {/* Consent */}
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-bg p-3.5 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
            />
            <span>
              I have read and agree to the{" "}
              <Link href="/terms" target="_blank" className="text-accent-fg hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/refunds" target="_blank" className="text-accent-fg hover:underline">
                Refund Policy
              </Link>{" "}
              of claimfame.lol
            </span>
          </label>
          <p className="mt-2 px-1 text-xs text-faint">
            <Link href="/privacy" target="_blank" className="underline-offset-2 hover:text-muted hover:underline">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/rules" target="_blank" className="underline-offset-2 hover:text-muted hover:underline">
              Rules
            </Link>
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
            >
              <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {error}
            </p>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="h-11 rounded-xl border border-line px-4 text-sm font-medium whitespace-nowrap transition hover:bg-surface-2"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!agreed || busy}
              onClick={confirm}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold whitespace-nowrap text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 sm:h-11"
            >
              {busy ? (
                <>
                  <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Opening checkout…
                </>
              ) : (
                <>
                  Continue to checkout <LuArrowRight className="h-4 w-4" aria-hidden />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
