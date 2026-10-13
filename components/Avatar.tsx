"use client";

import { useState } from "react";

const COLORS = ["#f97316", "#ef4444", "#ec4899", "#a855f7", "#6366f1", "#0ea5e9", "#14b8a6", "#22c55e", "#eab308"];

function colorFor(handle: string) {
  let h = 0;
  for (const ch of handle) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

export function Avatar({
  src,
  handle,
  size,
  square,
  className,
  fallbackColor,
}: {
  src: string | null;
  handle: string;
  size: number;
  /** Rounded square, for business logos. */
  square?: boolean;
  className?: string;
  /** Background for the letter fallback (default: a colour picked from the handle). */
  fallbackColor?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const showImage = src && failedSrc !== src;
  // The coloured letter tile is only a stand-in: once the real picture loads, drop it, or it shows through
  // logos with transparent backgrounds (e.g. a yellow square behind an app icon).
  const loaded = showImage && loadedSrc === src;

  return (
    <div
      className={`relative shrink-0 overflow-hidden ${square ? "rounded-[22%]" : "rounded-full"} ${className ?? ""}`}
      style={{ width: size, height: size, background: loaded ? "transparent" : (fallbackColor ?? colorFor(handle)) }}
    >
      {!loaded && (
        <span
          className="absolute inset-0 grid place-items-center font-display font-extrabold text-white uppercase"
          style={{ fontSize: size * 0.42 }}
          aria-hidden
        >
          {handle.replace(/[^a-z0-9]/gi, "").charAt(0) || "?"}
        </span>
      )}
      {showImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          // Catch images that finished (or failed) before hydration attached the handlers.
          ref={(img) => {
            if (!img?.complete) return;
            if (img.naturalWidth === 0) setFailedSrc(src);
            else setLoadedSrc(src);
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
