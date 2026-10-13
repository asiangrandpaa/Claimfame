import Link from "next/link";
import { LuAsterisk } from "react-icons/lu";
import { fromCents } from "@/lib/format";
import { Logo } from "./Logo";
import { PlatformIcon } from "./PlatformIcon";

const LINKS = [
  { href: "/rules", label: "Rules" },
  { href: "/faq", label: "FAQ" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Refunds" },
  { href: "/contact", label: "Contact" },
  { href: "/remove", label: "Remove a listing" },
];

export function Footer({ revenueCents, creators }: { revenueCents?: number; creators?: number }) {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6">
      {revenueCents !== undefined && creators !== undefined && (
        <div className="mb-10 flex flex-wrap items-baseline gap-x-8 gap-y-3 rounded-2xl border border-line bg-surface px-6 py-5">
          <p className="flex items-baseline gap-2.5">
            <span className="num font-display text-2xl font-medium tracking-tight">{fromCents(revenueCents)}</span>
            <span className="text-xs text-muted">paid all-time</span>
          </p>
          <LuAsterisk className="h-5 w-5 self-center text-accent-fg/60" aria-hidden />
          <p className="flex items-baseline gap-2.5">
            <span className="num font-display text-2xl font-medium tracking-tight">
              {creators.toLocaleString("en-US")}
            </span>
            <span className="text-xs text-muted">listings on the board</span>
          </p>
        </div>
      )}
      <div className="flex flex-col gap-5 border-t border-line pt-7 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Logo small />
          <p className="flex items-center gap-1.5 text-xs text-muted">
            Built by
            <a
              href="https://instagram.com/aimchillin"
              target="_blank"
              rel="noopener"
              className="flex items-center gap-1 font-medium text-text transition hover:text-accent-fg"
            >
              <PlatformIcon platform="instagram" className="h-3.5 w-3.5" /> @aimchillin
            </a>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            Follow
            <a
              href="https://x.com/claimfame_"
              target="_blank"
              rel="noopener"
              className="flex items-center gap-1 font-medium text-text transition hover:text-accent-fg"
            >
              <PlatformIcon platform="x" className="h-3.5 w-3.5" /> @claimfame_
            </a>
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted sm:ml-auto">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-accent-fg">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {/* Directory badges, kept as provided (they check for these exact links). */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
        <a
          href="https://publishyoursaas.com/listing/claimfame-lol"
          target="_blank"
          rel="noopener"
          data-publishyoursaas-badge="claimfame-lol"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- external badge, served as-is */}
          <img
            src="https://publishyoursaas.com/publishyoursaas-badge.svg"
            alt="claimfame.lol: a little fame, a lot of audacity is listed on publishyoursaas"
            width={240}
            height={60}
          />
        </a>
        <a href="https://smollaunch.com" target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element -- external badge, served as-is */}
          <img
            src="https://smollaunch.com/badges/featured.svg"
            alt="Claim Fame — Featured on Smol Launch"
            loading="lazy"
            width={250}
            height={60}
          />
        </a>
        <a href="https://frogdr.com/claimfame.lol?utm_source=claimfame.lol" target="_blank">
          {/* eslint-disable-next-line @next/next/no-img-element -- external badge, served as-is */}
          <img
            src="https://frogdr.com/claimfame.lol/badge-white.svg?badge=1&round=1&s=n"
            alt="Monitor your Domain Rating with FrogDR"
            width={250}
            height={54}
          />
        </a>
        <a href="https://rankcert.com/product/claimfame" target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element -- external badge, served as-is */}
          <img
            src="https://rankcert.com/badge/claimfame?style=card&theme=light"
            alt="ClaimFame on RankCert"
            width={240}
            height={64}
          />
        </a>
      </div>
    </footer>
  );
}
