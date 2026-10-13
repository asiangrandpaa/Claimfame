"use client";

import confetti from "canvas-confetti";
import { useEffect, useState } from "react";
import { LuDownload, LuShare } from "react-icons/lu";

type Props = {
  cardUrl: string;
  name: string;
  rank: number;
  nicheRank: number;
  niche: string;
  siteUrl: string;
  /** Confetti on mount: on for the post-payment page, off when opened from a listing page. */
  celebrate?: boolean;
};

export function ShareCard({ cardUrl, name, rank, nicheRank, niche, siteUrl, celebrate = true }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "listing";
  const filename = `claimfame-${slug}-rank-${nicheRank}.png`;

  useEffect(() => {
    if (celebrate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const colors = ["#d1fe17", "#f2f4ee", "#a6c912"];
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.35 }, colors });
      setTimeout(() => confetti({ particleCount: 80, spread: 120, origin: { y: 0.3 }, colors }), 350);
    }
    // Fetch the card up front: iOS only allows navigator.share() straight from the tap.
    let cancelled = false;
    fetch(cardUrl)
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((blob) => !cancelled && setFile(new File([blob], filename, { type: "image/png" })))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cardUrl, filename, celebrate]);

  const download = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Saved. Now add it to your story.");
  };

  const share = async () => {
    if (!file) return;
    const data = {
      files: [file],
      text: `#${nicheRank} in ${niche} and #${rank} overall on claimfame.lol 👑 ${siteUrl}`,
    };
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
        setStatus(null);
      } catch {
        // Share sheet dismissed.
      }
    } else {
      download();
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cardUrl}
        alt={`Share card: ${name} is #${nicheRank} in ${niche} and #${rank} overall on claimfame.lol`}
        width={1080}
        height={1920}
        onLoad={() => setLoaded(true)}
        // A tall card must still leave room for the buttons on short screens.
        className={`aspect-[9/16] w-auto max-w-[300px] rounded-2xl border border-line bg-surface shadow-[0_24px_80px_-24px] shadow-accent/25 transition-opacity duration-300 ${
          celebrate ? "w-full" : "max-h-[58dvh]"
        } ${loaded ? "opacity-100" : "animate-pulse opacity-60"}`}
      />
      <div className="mt-6 grid w-full max-w-[340px] grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={share}
          disabled={!file}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink transition hover:bg-accent-hover disabled:opacity-60"
        >
          <LuShare className="h-4.5 w-4.5" aria-hidden /> Share to story
        </button>
        <button
          type="button"
          onClick={download}
          disabled={!file}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-field-line bg-surface-2 font-medium transition hover:border-accent disabled:opacity-60"
        >
          <LuDownload className="h-4.5 w-4.5" aria-hidden /> Download
        </button>
      </div>
      <p className="mt-3 min-h-5 text-center text-xs text-muted">
        {status ?? "In Instagram's browser? Press and hold the card to save it."}
      </p>
    </div>
  );
}
