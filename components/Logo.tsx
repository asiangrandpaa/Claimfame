import Link from "next/link";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="17" fill="var(--accent)" />
      <path d="M11 31H23V51H11V31ZM26 20L34 13H40V51H26V42H31V24H26V20ZM43 36H54V51H43V36Z" fill="var(--bg)" />
    </svg>
  );
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="claimfame.lol home"
      className={`inline-flex shrink-0 items-center font-display font-bold tracking-[-0.05em] ${
        small ? "gap-2 text-xl" : "gap-2.5 text-[23px] sm:text-[26px]"
      }`}
    >
      <LogoMark className={small ? "h-6 w-6" : "h-8 w-8 sm:h-[34px] sm:w-[34px]"} />
      <span>
        claimfame<span className="text-accent-fg">.lol</span>
      </span>
    </Link>
  );
}
