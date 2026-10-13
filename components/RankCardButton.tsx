"use client";

import { useRef, useState } from "react";
import { LuImage, LuX } from "react-icons/lu";
import { ShareCard } from "./ShareCard";

type Props = { listingId: string; name: string; rank: number; nicheRank: number; niche: string; pageUrl: string };

/** "Rank card" on a listing page: opens the share card in a popup on the same page instead of a new tab. */
export function RankCardButton({
  listingId,
  name,
  rank,
  nicheRank,
  niche,
  pageUrl,
  className,
}: Props & { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  // Only mount the card (which downloads the image) once someone actually opens it.
  const [opened, setOpened] = useState(false);

  const open = () => {
    setOpened(true);
    ref.current?.showModal();
  };

  return (
    <>
      <button type="button" onClick={open} className={className}>
        <LuImage className="h-4 w-4" aria-hidden /> Rank card
      </button>
      <dialog
        ref={ref}
        // Clicking the dimmed backdrop (the dialog element itself) closes it.
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        aria-label={`Rank card for ${name}`}
        className="cf-pop m-auto w-[min(400px,calc(100%-32px))] rounded-2xl border border-card-line bg-surface p-0 text-text shadow-[0_24px_120px_#000a] backdrop:bg-backdrop/75 backdrop:backdrop-blur-sm"
      >
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 tabIndex={-1} autoFocus className="font-display text-xl font-semibold tracking-tight outline-none">
              Rank card
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-text"
            >
              <LuX className="h-5 w-5" />
            </button>
          </div>
          {opened && (
            <ShareCard
              cardUrl={`/api/card/${listingId}`}
              name={name}
              rank={rank}
              nicheRank={nicheRank}
              niche={niche}
              siteUrl={pageUrl}
              celebrate={false}
            />
          )}
        </div>
      </dialog>
    </>
  );
}
