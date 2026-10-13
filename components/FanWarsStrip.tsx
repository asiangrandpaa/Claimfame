import Link from "next/link";
import { LuArrowRight, LuSwords } from "react-icons/lu";
import { battleState, shareOfA } from "@/lib/battles";
import { dollars } from "@/lib/format";
import type { Battle, Listing } from "@/lib/types";
import { Avatar } from "./Avatar";

/** Home page row of fan wars, between the hero and the board. */
export function FanWarsStrip({ battles, listings }: { battles: Battle[]; listings: Listing[] }) {
  if (battles.length === 0) return null;
  return (
    <section aria-labelledby="fan-wars" className="mb-10">
      <div className="flex items-center justify-between">
        <h2 id="fan-wars" className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted">
          <LuSwords className="h-4 w-4 text-accent-fg" aria-hidden /> FAN WARS
        </h2>
        <Link href="/vs" className="flex items-center gap-1 text-xs text-accent-fg">
          All wars <LuArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
        {battles.map((battle) => {
          const { a, b } = battleState(battle, listings);
          const share = shareOfA(a, b);
          return (
            <Link
              key={battle.slug}
              href={`/vs/${battle.slug}`}
              className="w-[220px] shrink-0 rounded-xl border border-line bg-surface p-3 transition hover:border-soft-line sm:w-auto"
            >
              <div className="flex items-center gap-1.5">
                <Avatar src={a.avatar} handle={a.handle} size={26} fallbackColor={a.color} />
                <span className="text-[10px] font-bold text-faint">VS</span>
                <Avatar src={b.avatar} handle={b.handle} size={26} fallbackColor={b.color} />
              </div>
              <p className="mt-2 truncate text-sm font-semibold">{battle.title}</p>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div style={{ width: `${share}%`, background: a.color }} />
                <div className="flex-1" style={{ background: b.color }} />
              </div>
              <p className="num mt-1.5 flex justify-between text-[11px] text-muted">
                <span>{dollars(a.total)}</span>
                <span>{dollars(b.total)}</span>
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
