"use client";

import { useState } from "react";
import { LuCheck, LuLink2 } from "react-icons/lu";

export function CopyLink({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (e.g. some in-app browsers); nothing else to do.
    }
  };
  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? <LuCheck className="h-4 w-4 text-accent-fg" aria-hidden /> : <LuLink2 className="h-4 w-4" aria-hidden />}
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}
