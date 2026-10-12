"use client";

import { useState } from "react";
import { LuCheck, LuLink2 } from "react-icons/lu";

/** Copies `value`, or the current page address if none is given. */
export function CopyLink({ className, value }: { className?: string; value?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value ?? window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (e.g. some in-app browsers); nothing else to do.
    }
  };
  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? (
        <LuCheck className="h-4 w-4 text-accent-fg" aria-hidden />
      ) : (
        <LuLink2 className="h-4 w-4" aria-hidden />
      )}
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}
