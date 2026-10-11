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
}: {
  src: string | null;
  handle: string;
  size: number;
  /** Rounded square, for business logos. */
  square?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = src && failedSrc !== src;

  return (
    <div
      className={`relative shrink-0 overflow-hidden ${square ? "rounded-[22%]" : "rounded-full"} ${className ?? ""}`}
      style={{ width: size, height: size, background: colorFor(handle) }}
    >
      <span
        className="absolute inset-0 grid place-items-center font-display font-extrabold text-white uppercase"
        style={{ fontSize: size * 0.42 }}
        aria-hidden
      >
        {handle.replace(/[^a-z0-9]/gi, "").charAt(0) || "?"}
      </span>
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
          onError={() => setFailedSrc(src)}
          // Catch images that failed before hydration attached onError.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
