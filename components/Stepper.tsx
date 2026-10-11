"use client";

import { useEffect, useRef } from "react";

/** A −/+ button that repeats (and speeds up) while held. */
export function StepButton({
  dir,
  onStep,
  disabled,
  className,
}: {
  dir: 1 | -1;
  onStep: (dir: 1 | -1, times: number) => void;
  disabled?: boolean;
  className?: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count = useRef(0);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => stop, []);

  const start = () => {
    count.current = 0;
    onStep(dir, 1);
    const repeat = () => {
      count.current++;
      // Accelerate: step by 1, then 5, then 25 the longer it's held.
      onStep(dir, count.current > 30 ? 25 : count.current > 12 ? 5 : 1);
      timer.current = setTimeout(repeat, 70);
    };
    timer.current = setTimeout(repeat, 400);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={dir === 1 ? "Increase amount" : "Decrease amount"}
      onPointerDown={(e) => {
        e.preventDefault();
        start();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onStep(dir, 1);
        }
      }}
      className={`grid shrink-0 select-none place-items-center rounded-full bg-accent/15 text-accent-fg transition hover:bg-accent/25 active:scale-90 disabled:opacity-30 ${className ?? ""}`}
      style={{ touchAction: "manipulation" }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[50%] w-[50%]"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M5 12h14" />
        {dir === 1 && <path d="M12 5v14" />}
      </svg>
    </button>
  );
}
