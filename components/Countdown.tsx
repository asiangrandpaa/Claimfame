"use client";

import { useEffect, useState } from "react";

function untilMidnightUtc() {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const s = Math.max(0, Math.floor((next - now.getTime()) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

export function Countdown() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setText(untilMidnightUtc());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return <span className="num">{text ?? "--:--:--"}</span>;
}
