import { LuArrowUpRight, LuCrown } from "react-icons/lu";
import { fromCents } from "@/lib/format";
import type { TickerEvent } from "@/lib/types";
import { TimeAgo } from "./TimeAgo";

export function Ticker({ events }: { events: TickerEvent[] }) {
  const items = events.map((e) => (
    <span key={e.id} className="mr-9 inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="h-[3px] w-[3px] rounded-full bg-faint" aria-hidden />
      <b className="font-medium text-text/85">{e.label}</b>
      took <span className="text-accent-fg">#{e.rank}</span> for {fromCents(e.amount_cents)}
      {e.rank === 1 ? (
        <LuCrown className="h-3.5 w-3.5 text-accent-fg" aria-hidden />
      ) : (
        <LuArrowUpRight className="h-3.5 w-3.5 text-accent-fg" aria-hidden />
      )}
      {/* A history, not current standings: say when, or two "took #1" lines look contradictory. */}
      <span className="text-faint">
        <TimeAgo iso={e.created_at} />
      </span>
    </span>
  ));

  return (
    <div
      className="overflow-hidden text-xs text-muted"
      style={{ maskImage: "linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 36px), transparent)" }}
    >
      <div
        className="ticker-track flex w-max pl-6"
        style={{ "--ticker-duration": `${events.length * 6}s` } as React.CSSProperties}
      >
        <div className="flex">{items}</div>
        <div className="flex" aria-hidden>
          {items}
        </div>
      </div>
    </div>
  );
}
