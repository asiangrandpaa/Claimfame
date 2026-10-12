"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuArrowDown,
  LuArrowUpRight,
  LuAsterisk,
  LuChevronDown,
  LuChevronRight,
  LuCircleAlert,
  LuCrown,
  LuGem,
  LuLayoutGrid,
  LuLink2,
  LuStore,
  LuUser,
} from "react-icons/lu";
import { paymentBoards, rankBoard, type Ranked, selfOn } from "@/lib/boards";
import { dollars, timeAgo } from "@/lib/format";
import {
  BUSINESS_CATEGORIES,
  CREATOR_NICHES,
  isNicheFor,
  type ListingKind,
  NICHES,
  nichesFor,
  shortNiche,
} from "@/lib/niches";
import {
  avatarUrl,
  displayHandle,
  kindOf,
  listingName,
  listingPath,
  parseProfile,
  PLATFORM_LABEL,
  PLATFORMS,
  validateHandle,
} from "@/lib/platforms";
import {
  type BoardCheck,
  type Entry,
  chargeAllowed,
  MIN_NEW,
  minTotal,
  priceForRank,
  rankFor,
  snapTotal,
  TOP_PREMIUM,
} from "@/lib/rank";
import type { BoardKey, Listing, Platform } from "@/lib/types";
import { Avatar } from "./Avatar";
import { type ClaimSummary, ConfirmClaim } from "./ConfirmClaim";
import { Countdown } from "./Countdown";
import { NicheIcon } from "./NicheIcon";
import { PlatformIcon } from "./PlatformIcon";
import { StepButton } from "./Stepper";

const PAGE_SIZE = 50;

export function Board({ listings }: { listings: Listing[] }) {
  // Links from listing pages: ?niche=…&take=<rank>, ?link=<profile or site>, ?tab=today.
  const params = useSearchParams();
  const paramNiche = params.get("niche");
  const startNiche = paramNiche && NICHES.includes(paramNiche) ? paramNiche : "all";
  const [tab, setTab] = useState<BoardKey>(params.get("tab") === "today" ? "today" : "all");
  const [nicheFilter, setNicheFilter] = useState<string>(startNiche);
  const [takeRank, setTakeRank] = useState<number | null>(() => {
    const n = Number(params.get("take"));
    return Number.isInteger(n) && n > 0 ? n : null;
  });
  const [typeFilter, setTypeFilter] = useState<"all" | ListingKind>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [input, setInput] = useState(() => params.get("link") ?? "");
  const [pickedPlatform, setPickedPlatform] = useState<Platform | null>(null);
  const [niche, setNiche] = useState(startNiche === "all" ? "" : startNiche);
  const [amount, setAmount] = useState<number | null>(null); // target total in dollars
  // What's in the amount box while someone is typing; snapped to a valid total when they leave it.
  const [draft, setDraft] = useState<string | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ClaimSummary | null>(null);
  // Shown in the error box under the claim bar after pressing "Claim rank".
  const [error, setError] = useState<{
    field: "link" | "niche" | "amount";
    message: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const claimCardRef = useRef<HTMLDivElement>(null);
  const [flash, setFlash] = useState(false);
  const chipsRef = useRef<HTMLDivElement>(null);

  // Relative times are computed after mount so the server render stays static.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  // ----- Claim bar -----
  const parsed = useMemo(() => {
    const p = parseProfile(input);
    if (!p.ok && p.needsPlatform && pickedPlatform) return validateHandle(pickedPlatform, p.handle);
    return p;
  }, [input, pickedPlatform]);

  const existing = parsed.ok
    ? listings.find((l) => l.platform === parsed.platform && l.handle === parsed.handle)
    : undefined;

  // Creators and businesses pick from different category lists.
  const kind: ListingKind | null = parsed.ok ? kindOf(parsed.platform) : null;
  const claimNiche = existing?.niche ?? (niche && (!kind || isNicheFor(kind, niche)) ? niche : "");
  const name = parsed.ok ? displayHandle(parsed.platform, parsed.handle) : "";

  // Each niche is its own leaderboard, ranked from #1. While an existing listing is in the
  // claim box under a filter, show its own type and niche board.
  const type = existing && typeFilter !== "all" ? kindOf(existing.platform) : typeFilter;
  const scope = existing && nicheFilter !== "all" ? existing.niche : nicheFilter;
  const ofType = type === "all" ? listings : listings.filter((l) => kindOf(l.platform) === type);
  const inScope = scope === "all" ? ofType : ofType.filter((l) => l.niche === scope);
  const chipNiches = type === "creator" ? CREATOR_NICHES : type === "business" ? BUSINESS_CATEGORIES : NICHES;
  const board = rankBoard(inScope, tab);
  // The sidebar previews whichever board isn't showing in the main list.
  const sideTab: BoardKey = tab === "today" ? "all" : "today";
  const sideBoard = rankBoard(inScope, sideTab);
  // Who a claim at #1 would overtake on the board being viewed (shown under the Claim button).
  const leader = board.find((r) => r.id !== existing?.id);
  const entries: Entry[] = board;

  // Arriving from a listing page's "Take this spot" / "Raise it": bring the claim box into view.
  useEffect(() => {
    if (params.get("take") || params.get("link")) {
      claimCardRef.current?.scrollIntoView({ block: "center" });
      if (!params.get("link")) inputRef.current?.focus({ preventScroll: true });
    }
  }, [params]);

  // Keep the active niche chip in view (e.g. after picking a niche from the dropdown).
  useEffect(() => {
    const row = chipsRef.current;
    const chip = row?.querySelector<HTMLElement>(`[data-niche="${CSS.escape(scope)}"]`);
    if (!row || !chip) return;
    const left = chip.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + chip.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
    }
  }, [scope]);
  const existingOnBoard = existing ? board.find((r) => r.id === existing.id) : undefined;
  const self = selfOn(board, existing);

  // A payment counts toward the overall and niche boards, all-time and today. The TOP_PREMIUM
  // rule for taking #1 must hold on all of them, not just the one being viewed.
  const active: BoardCheck = { sorted: entries, self };
  const boards: BoardCheck[] = [active, ...paymentBoards(listings, existing, claimNiche || null)];

  const normalize = (value: number) =>
    snapTotal(active, boards, value, 1) ?? snapTotal(active, boards, value, -1) ?? minTotal(self);
  // A "Take this spot" link pre-fills the price for that rank until the visitor changes anything.
  const takeTarget = takeRank && takeRank <= entries.length ? priceForRank(entries, takeRank, self) : null;
  const target = normalize(amount ?? takeTarget ?? priceForRank(entries, 1, self));
  const targetRank = rankFor(entries, target, self);
  const charge = target - (self?.total ?? 0);

  const step = (dir: 1 | -1, times: number) => {
    if (error?.field === "amount") setError(null);
    setDraft(null);
    setAmount((prev) => {
      let v = normalize(prev ?? priceForRank(entries, 1, self));
      for (let i = 0; i < times; i++) {
        const next = snapTotal(active, boards, v + dir, dir);
        if (next === null) break;
        v = next;
      }
      return v;
    });
  };

  const onInput = (value: string) => {
    const p = parseProfile(value);
    const next = p.ok ? listings.find((l) => l.platform === p.platform && l.handle === p.handle) : undefined;
    // An existing creator's totals differ, so don't carry an amount across creators.
    if (next?.id !== existing?.id) {
      setAmount(null);
      setTakeRank(null);
    }
    setInput(value);
    setPickedPlatform(null);
    setNotice(null);
    setError(null);
  };

  const fail = (field: "link" | "niche" | "amount", message: string) => {
    setNotice(null);
    setError({ field, message });
    if (field === "link") inputRef.current?.focus();
  };

  const onClaim = () => {
    if (!input.trim()) return fail("link", "Paste a profile or website link to claim a spot.");
    if (!parsed.ok) {
      return fail("link", parsed.needsPlatform ? `Tap the platform @${parsed.handle} is on.` : parsed.error);
    }
    if (!claimNiche) return fail("niche", `Choose a ${kind === "business" ? "category" : "niche"} for ${name}.`);
    // The amount controls already keep this valid; this mirrors the server's check.
    if (charge < (existing ? 1 : MIN_NEW)) {
      return fail(
        "amount",
        existing ? `Add at least $1 to raise ${name}.` : `Pay at least $${MIN_NEW} to claim a spot.`,
      );
    }
    if (!chargeAllowed(boards, charge)) {
      return fail(
        "amount",
        `Taking #1 costs at least $${TOP_PREMIUM} more than the current #1. Pick a different amount.`,
      );
    }
    setError(null);

    // Overall all-time rank, shown alongside niche / Today ranks.
    const overall = boards[1];
    const showOverall = scope !== "all" || tab === "today";
    setConfirm({
      name: existing ? listingName(existing) : name,
      platform: parsed.platform,
      avatar: existing?.avatar_url ?? avatarUrl(parsed.platform, parsed.handle),
      rank: targetRank,
      boardLabel: [tab === "today" ? "Today" : "All-time", scope !== "all" ? scope : null].filter(Boolean).join(" · "),
      overallRank: showOverall ? rankFor(overall.sorted, (overall.self?.total ?? 0) + charge, overall.self) : null,
      niche: claimNiche,
      total: target,
      charge,
      isNew: !existing,
    });
  };

  /** Ask the server to validate the claim and open hosted checkout. Returns an error message, or redirects. */
  const onConfirm = async (): Promise<string | null> => {
    if (!parsed.ok) return "Paste a profile or website link first.";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: parsed.platform,
          handle: parsed.handle,
          niche: claimNiche,
          charge,
        }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) return body.error ?? "Couldn't start checkout. Try again.";
      window.location.assign(body.url);
      return null;
    } catch {
      return "Couldn't reach the server. Check your connection and try again.";
    }
  };

  const selectNiche = (n: string) => {
    setError(null);
    setNicheFilter(n);
    setVisible(PAGE_SIZE);
    setAmount(null);
    setTakeRank(null);
    if (n !== "all" && (!kind || isNicheFor(kind, n))) setNiche(n);
  };

  const switchType = (t: "all" | ListingKind) => {
    setTypeFilter(t);
    setVisible(PAGE_SIZE);
    setAmount(null);
    setTakeRank(null);
    if (t !== "all" && nicheFilter !== "all" && !nichesFor(t).includes(nicheFilter)) setNicheFilter("all");
  };

  const switchTab = (t: BoardKey) => {
    setTab(t);
    setVisible(PAGE_SIZE);
    setAmount(null);
    setTakeRank(null);
  };

  // ----- List -----
  const filtered = board;
  const shown = filtered.slice(0, visible);

  // "all-time", "today", or "in Fitness" etc., for the hero copy.
  const boardName = [tab === "today" ? "today" : "all-time", scope !== "all" ? `in ${shortNiche(scope)}` : null]
    .filter(Boolean)
    .join(" ");
  const topFaces = rankBoard(listings, "all").slice(0, 4);

  const pendingHandle = !parsed.ok && parsed.needsPlatform ? parsed.handle : null;

  // Price to take a row's rank, or null when it can't be "claimed" (it's the pasted
  // creator's own row, or a rank below where they already are).
  const rowPrice = (r: Ranked) => {
    if (existingOnBoard && r.rank >= existingOnBoard.rank) return null;
    return normalize(priceForRank(entries, r.rank, self));
  };

  const claimRow = (rank: number, price: number) => {
    setAmount(price);
    setNotice(null);
    setError(null);
    claimCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 1600);
    if (!input) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 450);
  };

  return (
    <>
      {/* ----- Hero: pitch on the left, claim card on the right ----- */}
      <section className="grid items-center gap-7 pt-6 pb-9 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-14 lg:pt-7 lg:pb-7">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted">
            <LuAsterisk className="h-4 w-4 text-accent-fg" aria-hidden /> THE TOP IS FOR SALE.
          </p>

          <h1 className="mt-8 font-display text-[clamp(44px,8vw,72px)] leading-[1] font-semibold tracking-[-0.055em]">
            {existing ? "Raise to" : "Claim"}{" "}
            <span className="relative inline-block">
              #{targetRank}
              <CrownDoodle />
            </span>
            {scope !== "all" && (
              <span className="mt-2 flex items-center gap-2 text-[0.38em] tracking-[-0.03em] text-text/90">
                in <NicheIcon niche={scope} className="h-[0.9em] w-[0.9em] text-accent-fg" /> {scope}
              </span>
            )}
          </h1>

          <div className="mt-3 flex items-center gap-3 sm:gap-4">
            <StepButton
              dir={-1}
              onStep={step}
              disabled={target <= minTotal(self)}
              className="h-10 w-10 border border-accent/20 sm:h-12 sm:w-12"
            />
            <button
              type="button"
              onClick={() => {
                amountRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                amountRef.current?.focus({ preventScroll: true });
              }}
              title="Type an amount"
              className="num cursor-text font-display text-[clamp(44px,8vw,72px)] leading-none font-semibold tracking-[-0.055em] text-accent-fg"
            >
              {dollars(target)}
            </button>
            <StepButton dir={1} onStep={step} className="h-10 w-10 border border-accent/20 sm:h-12 sm:w-12" />
          </div>

          {/* Only shown for a listing that's already on the board: what checkout will actually charge. */}
          {existing && (
            <p className="mt-4 text-sm text-muted">
              {self ? (
                <>
                  Already on the board at {dollars(self.total)}. Checkout only charges the{" "}
                  <b className="font-semibold text-accent-fg">{dollars(charge)}</b> difference.
                </>
              ) : (
                <>
                  Already listed. Checkout charges <b className="font-semibold text-accent-fg">{dollars(charge)}</b> to
                  put it at #{targetRank} {boardName}.
                </>
              )}
            </p>
          )}

          <a href="#board-title" className="group mt-6 hidden items-center gap-3 text-sm sm:inline-flex">
            {listings.length > 0 && (
              <span className="flex -space-x-2.5">
                {/* Later faces would paint over earlier ones; stack them so #1 sits in front. */}
                {topFaces.map((l, i) => (
                  <span key={l.id} className="relative" style={{ zIndex: topFaces.length - i }}>
                    <Avatar
                      src={l.avatar_url}
                      handle={l.handle}
                      size={34}
                      square={l.platform === "website"}
                      className="ring-2 ring-bg"
                    />
                  </span>
                ))}
              </span>
            )}
            <span>
              {listings.length > 0 ? (
                <>
                  <b className="font-medium text-text">{listings.length.toLocaleString("en-US")} on the board.</b>{" "}
                  <span className="text-muted">One top spot.</span>
                </>
              ) : (
                <>
                  <b className="font-medium text-text">The board is empty.</b>{" "}
                  <span className="text-muted">#1 is wide open.</span>
                </>
              )}
            </span>
            <LuArrowDown className="h-4 w-4 text-muted transition group-hover:translate-y-0.5 group-hover:text-accent-fg" />
          </a>
        </div>

        {/* Claim card: styled after higgsfield.ai's plan cards (wine gradient, inner panel, pink button). */}
        <div
          ref={claimCardRef}
          className="relative scroll-mt-24 rounded-[24px] border border-claim-line p-5"
          style={{
            background:
              "radial-gradient(130% 90% at 100% 0%, var(--claim-wine) 0%, var(--claim-plum) 38%, var(--claim-dusk) 68%, var(--claim-ink) 100%)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-0.5 font-display text-[24px] leading-none font-bold tracking-[-0.04em] text-white sm:mr-1 sm:text-[28px]">
              YOUR SPOT
            </h2>
            <span className="-skew-x-6 rounded-md bg-claim-pink px-1.5 py-1 text-[11px] leading-none font-bold text-white italic sm:px-2 sm:text-[13px]">
              FROM ${MIN_NEW}
            </span>
            <span className="flex -skew-x-6 items-center gap-1 rounded-md bg-claim-blue px-1.5 py-1 text-[11px] leading-none font-bold text-white italic sm:px-2 sm:text-[13px]">
              <LuGem className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden /> INSTANT
            </span>
          </div>
          <p className="mt-1.5 text-[14px] text-claim-muted">Paste any profile or website to claim it.</p>

          {/* Inner panel: who, where, how much */}
          <div className="mt-4 rounded-2xl bg-white/[0.06] p-3.5">
            <div
              className={`flex h-12 items-center gap-2.5 rounded-xl border bg-black/25 px-4 transition-shadow duration-300 focus-within:border-claim-pink/70 focus-within:shadow-[0_0_0_3px] focus-within:shadow-claim-pink/15 ${
                flash
                  ? "border-claim-pink shadow-[0_0_0_4px] shadow-claim-pink/40"
                  : error?.field === "link"
                    ? "border-danger-field"
                    : "border-white/10"
              }`}
            >
              {parsed.ok ? (
                <Avatar
                  src={existing?.avatar_url ?? avatarUrl(parsed.platform, parsed.handle)}
                  handle={parsed.handle}
                  size={24}
                  square={parsed.platform === "website"}
                />
              ) : (
                <LuLink2 className="h-4.5 w-4.5 shrink-0 text-claim-muted" aria-hidden />
              )}
              <input
                id="claim-link"
                ref={inputRef}
                value={input}
                onChange={(e) => onInput(e.target.value)}
                placeholder="Paste a profile or website link"
                aria-label="Profile or website link"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-claim-muted"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => {
                    onInput("");
                    setAmount(null);
                  }}
                  className="text-xl leading-none text-claim-muted"
                  aria-label="Clear"
                >
                  ×
                </button>
              )}
            </div>

            {/* What was pasted */}
            <div className="mt-2.5 min-h-5 text-[13px] text-claim-muted">
              {!input.trim() && (
                <p className="flex items-center gap-2.5">
                  {[...PLATFORMS, "website" as const].map((p) => (
                    <PlatformIcon key={p} platform={p} className="h-4 w-4" />
                  ))}
                  <span>Any profile or website.</span>
                </p>
              )}
              {parsed.ok && (
                <p className="flex flex-wrap items-center gap-x-1.5">
                  <PlatformIcon platform={parsed.platform} className="h-3.5 w-3.5 text-white" />
                  <span className="font-medium text-white">{existing ? listingName(existing) : name}</span>
                  <span>
                    {existingOnBoard
                      ? `is #${existingOnBoard.rank} with ${dollars(existingOnBoard.total)}.`
                      : existing
                        ? "is already listed."
                        : "is new to the board."}
                  </span>
                </p>
              )}
              {pendingHandle && (
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    Where is <b className="text-white">@{pendingHandle}</b>?
                  </span>
                  {PLATFORMS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setPickedPlatform(p);
                        setAmount(null);
                        setError(null);
                      }}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/10 px-2.5 text-xs text-white transition hover:border-claim-pink"
                    >
                      <PlatformIcon platform={p} className="h-3.5 w-3.5" />
                      {PLATFORM_LABEL[p]}
                    </button>
                  ))}
                </div>
              )}
              {notice && <p className="mt-1 text-white">{notice}</p>}
            </div>

            {(input.trim() || claimNiche || error?.field === "niche") && (
              <div className="relative mt-3">
                <select
                  value={claimNiche}
                  onChange={(e) => {
                    selectNiche(e.target.value);
                    setNotice(null);
                  }}
                  disabled={!!existing}
                  aria-label={kind === "business" ? "Category" : "Niche"}
                  className={`h-12 w-full appearance-none rounded-xl border bg-black/25 pr-10 pl-4 text-sm outline-none focus:border-claim-pink/70 disabled:opacity-60 ${
                    error?.field === "niche" ? "border-danger-field" : "border-white/10"
                  } ${claimNiche ? "text-white" : "text-claim-muted"}`}
                >
                  <option value="" disabled>
                    {kind === "business" ? "Choose a category" : kind ? "Choose a niche" : "Choose a niche or category"}
                  </option>
                  {kind ? (
                    nichesFor(kind).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))
                  ) : (
                    <>
                      <optgroup label="Creators">
                        {CREATOR_NICHES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Businesses">
                        {BUSINESS_CATEGORIES.map((n) => (
                          <option key={`b-${n}`} value={n}>
                            {n}
                          </option>
                        ))}
                      </optgroup>
                    </>
                  )}
                </select>
                <LuChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-claim-muted" />
              </div>
            )}

            {/* Rank line, like the plan card's "1,800 credits/mo." */}
            <p className="mt-3 flex items-center gap-2.5 text-[16px] font-semibold text-white">
              <LuCrown className="h-5 w-5 text-white/80" aria-hidden />#{targetRank} {boardName}
            </p>
            {(self || (draft !== null && draft !== "" && Number(draft) !== target)) && (
              <p className="mt-1 pl-[30px] text-[13px] text-claim-muted">
                {self ? `${dollars(self.total)} now → ${dollars(target)} total` : `rounds to ${dollars(target)}`}
              </p>
            )}

            <div
              className={`mt-3 flex h-12 items-center justify-between rounded-xl border bg-black/25 px-1.5 transition-shadow focus-within:border-claim-pink/70 ${
                error?.field === "amount" ? "border-danger-field" : "border-white/10"
              }`}
            >
              <StepButton
                dir={-1}
                onStep={step}
                disabled={target <= minTotal(self)}
                className="h-9 w-9 rounded-lg! bg-white/10! text-white! hover:bg-white/20!"
              />
              <label className="num flex min-w-0 flex-1 items-center justify-center font-display text-[22px] font-semibold tracking-[-0.04em] text-white">
                <span className="text-claim-muted">$</span>
                <input
                  ref={amountRef}
                  value={draft ?? target.toLocaleString("en-US")}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 7);
                    setDraft(digits);
                    // An empty box (or just zeros) keeps the last amount rather than jumping to #1's price.
                    if (digits) setAmount(Number(digits));
                    setTakeRank(null);
                    if (error?.field === "amount") setError(null);
                  }}
                  onFocus={(e) => e.target.select()}
                  onBlur={() => {
                    if (draft !== null) setAmount(target);
                    setDraft(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="Claim amount in US dollars"
                  style={{ width: `${Math.max(2, (draft ?? target.toLocaleString("en-US")).length) + 0.5}ch` }}
                  className="min-w-0 bg-transparent text-left outline-none"
                />
              </label>
              <StepButton
                dir={1}
                onStep={step}
                className="h-9 w-9 rounded-lg! bg-white/10! text-white! hover:bg-white/20!"
              />
            </div>
          </div>

          {/* Price, like "$59 per month" */}
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5">
            <span className="num font-display text-[38px] leading-none font-bold tracking-[-0.04em] text-white">
              {dollars(charge)}
            </span>
            <span className="text-[15px] text-claim-muted">{existing ? "more, paid once" : "paid once"}</span>
          </p>

          {/* Error box: a bad link shows as you type; everything else after pressing Claim rank. */}
          {(error || (!parsed.ok && !parsed.needsPlatform && input.trim())) && (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
            >
              <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {error?.message ?? (!parsed.ok && !parsed.needsPlatform ? parsed.error : "")}
            </p>
          )}

          {/* Button with its 3D lip, sitting on a strip like "Save $240 compared to monthly" */}
          <div className="mt-4">
            <button
              type="button"
              onClick={onClaim}
              className="relative z-10 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-claim-btn-from to-claim-btn-to text-[17px] font-semibold text-white shadow-[0_5px_0_var(--claim-btn-lip)] transition hover:brightness-110 active:translate-y-[3px] active:shadow-[0_2px_0_var(--claim-btn-lip)]"
            >
              {existing ? `Pay ${dollars(charge)} more` : "Claim rank"}{" "}
              <LuArrowUpRight className="h-5 w-5" aria-hidden />
            </button>
            <p className="-mt-3 rounded-b-2xl border border-t-0 border-claim-foot-line bg-claim-foot px-4 pt-[20px] pb-2.5 text-center text-[13px] text-claim-muted">
              {leader && targetRank === 1 && leader.id !== existing?.id ? (
                <>
                  <b className="font-semibold text-white">Takes #1</b> from {listingName(leader)}
                </>
              ) : (
                <>
                  <b className="font-semibold text-white">Lands at #{targetRank}</b> {boardName}
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ----- Board ----- */}
      <section aria-labelledby="board-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="board-title" className="font-display text-[28px] font-medium tracking-[-0.04em]">
              {scope === "all" ? "The board" : scope}
              <span className="text-accent-fg">.</span>
            </h2>
            <p className="mt-1 text-xs text-muted">
              {tab === "today" ? (
                <>
                  Resets in <Countdown /> · midnight UTC
                </>
              ) : (
                <>Every dollar ever paid. Never expires.</>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Creators / businesses */}
            <div className="flex gap-1.5" role="group" aria-label="Show">
              {(
                [
                  ["all", "All", LuLayoutGrid],
                  ["creator", "Creators", LuUser],
                  ["business", "Businesses", LuStore],
                ] as const
              ).map(([t, label, Icon]) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => switchType(t)}
                  aria-pressed={type === t}
                  className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition ${
                    type === t
                      ? "border-soft-line bg-soft font-medium text-text"
                      : "border-line text-muted hover:text-text"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
                </button>
              ))}
            </div>
            <div className="flex gap-1 rounded-xl border border-line bg-deep p-1">
              {(["all", "today"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => switchTab(t)}
                  aria-pressed={tab === t}
                  className={`flex h-9 items-center gap-2 rounded-lg border px-4 text-sm transition ${
                    tab === t
                      ? "border-soft-line bg-soft font-medium text-text"
                      : "border-transparent text-muted hover:text-text"
                  }`}
                >
                  {t === "all" ? (
                    <>
                      <LuCrown className="h-3.5 w-3.5 text-accent-fg" aria-hidden /> All-time
                    </>
                  ) : (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Today
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Niche chips */}
        <div
          ref={chipsRef}
          className="no-scrollbar -mx-4 mt-4 overflow-x-auto border-y border-line px-4 py-3 sm:mx-0 sm:px-0"
          style={{
            maskImage: "linear-gradient(90deg, #000 calc(100% - 28px), transparent)",
          }}
        >
          <div className="flex w-max gap-1.5">
            {["all", ...chipNiches].map((n) => (
              <button
                key={n}
                type="button"
                data-niche={n}
                onClick={() => selectNiche(n)}
                aria-pressed={scope === n}
                className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] whitespace-nowrap transition ${
                  scope === n
                    ? "border-accent bg-accent font-semibold text-accent-ink"
                    : "border-line text-muted hover:border-soft-line-hover hover:text-text"
                }`}
              >
                <NicheIcon niche={n} className="h-3.5 w-3.5" />
                {n === "all" ? "All" : shortNiche(n)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            {shown.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-soft-line bg-deep px-6 py-14 text-center">
                <LuCrown className="mx-auto h-7 w-7 text-accent-fg" aria-hidden />
                <p className="mt-3 font-display text-xl font-medium">
                  {tab === "today" ? "Today's crown is up for grabs." : `No one in ${shortNiche(scope)} yet.`}
                </p>
                <p className="mt-1 text-sm text-muted">Be the first to claim it.</p>
              </div>
            ) : (
              <ol>
                {shown.map((r) => (
                  <Row key={r.id} row={r} now={now} price={rowPrice(r)} onClaim={claimRow} />
                ))}
              </ol>
            )}
            {filtered.length > visible && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="mx-auto mt-6 flex h-11 items-center gap-2 rounded-xl border border-soft-line bg-soft px-5 text-sm text-sage-3"
              >
                Show more
              </button>
            )}
          </div>

          <aside className="hidden lg:block">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  {sideTab === "today" ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Today&apos;s ranking
                    </>
                  ) : (
                    <>
                      <LuCrown className="h-3.5 w-3.5 text-accent-fg" aria-hidden /> All-time ranking
                    </>
                  )}
                </h3>
                <button
                  type="button"
                  onClick={() => switchTab(sideTab)}
                  className="flex items-center text-xs text-accent-fg"
                >
                  See all <LuChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {sideBoard.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  {sideTab === "today"
                    ? "Nobody has claimed a rank since midnight UTC."
                    : "Nobody is on this board yet."}
                </p>
              ) : (
                <ol className="mt-4 space-y-3">
                  {sideBoard.slice(0, 5).map((r) => (
                    <li key={r.id} className="flex items-center gap-2.5 text-sm">
                      <span className="num w-5 font-display text-xs text-faint">{String(r.rank).padStart(2, "0")}</span>
                      <Avatar src={r.avatar_url} handle={r.handle} size={28} square={r.platform === "website"} />
                      <span className="min-w-0 flex-1 truncate">{listingName(r)}</span>
                      <span className="num font-display font-medium text-accent-fg">{dollars(r.total)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>
      </section>

      <ConfirmClaim claim={confirm} onClose={() => setConfirm(null)} onConfirm={onConfirm} />
    </>
  );
}

function CrownDoodle() {
  return (
    <svg
      viewBox="0 0 50 45"
      className="absolute -top-[0.3em] -right-[0.42em] h-[0.42em] w-[0.46em] rotate-[14deg] text-accent-fg"
      aria-hidden
    >
      <path
        d="m5 24-2-15 13 8L25 3l8 14 14-8-4 23-35 2M12 41l29-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Row({
  row,
  now,
  price,
  onClaim,
}: {
  row: Ranked;
  now: number | null;
  price: number | null;
  onClaim: (rank: number, price: number) => void;
}) {
  const top = row.rank <= 3;
  const first = row.rank === 1;
  // Through /go so the visit is counted.
  const open = () => window.open(`/go/${row.id}`, "_blank", "noopener,noreferrer");
  const domain = row.profile_url.replace(/^https:\/\//, "");
  const business = row.platform === "website";
  const size = first ? 52 : top ? 50 : 44;
  const claim = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (price !== null) onClaim(row.rank, price);
  };

  return (
    <li
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => e.key === "Enter" && open()}
      className={`group relative flex cursor-pointer items-center gap-3 px-3 transition sm:gap-4 sm:px-5 ${
        first
          ? "mb-2 rounded-xl border border-lead-line bg-gradient-to-r from-lead-from to-lead-to py-5 shadow-[inset_3px_0_0_var(--accent)]"
          : top
            ? "mb-2 rounded-xl border border-soft-line bg-top py-4 hover:bg-soft-hover"
            : "border-b border-row-line py-4 hover:bg-row-hover"
      }`}
    >
      {/* Mouse users: a pill floats over the row on hover. */}
      {price !== null && (
        <button
          type="button"
          onClick={claim}
          tabIndex={-1}
          className="num pointer-events-none absolute -top-3.5 left-1/2 z-10 hidden -translate-x-1/2 translate-y-1 rounded-full bg-accent px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap text-accent-ink opacity-0 shadow-[0_6px_20px_-6px] shadow-accent/50 transition group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 hover:bg-accent-hover [@media(hover:hover)]:block"
        >
          claim this rank for {dollars(price)}
        </button>
      )}

      <span
        className={`num flex w-7 shrink-0 flex-col items-center font-display leading-none tracking-tight sm:w-9 ${
          first ? "text-2xl text-accent-fg" : top ? "text-2xl text-sage-3" : "text-base text-sage-5"
        }`}
      >
        {first && <LuCrown className="mb-1 h-3.5 w-3.5" aria-hidden />}
        {String(row.rank).padStart(2, "0")}
      </span>

      <span className="relative shrink-0">
        <span
          className={`block ${business ? "rounded-[14px]" : "rounded-full"} ${first && !business ? "border-2 border-accent bg-lead-avatar p-[3px]" : ""}`}
        >
          <Avatar src={row.avatar_url} handle={row.handle} size={size} square={business} />
        </span>
        <span
          className={`absolute -right-1 -bottom-0.5 grid h-5 w-5 place-items-center rounded-full border-2 ${
            first ? "border-badge-ring bg-accent text-accent-ink" : "border-bg bg-soft-2 text-sage-2"
          }`}
        >
          <PlatformIcon platform={row.platform} className="h-2.5 w-2.5" />
        </span>
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <span
            className={`truncate font-semibold tracking-tight transition group-hover:text-accent-fg ${
              top ? "text-base sm:text-[17px]" : "text-[15px]"
            }`}
          >
            {listingName(row)}
          </span>
          <span
            className={`num ml-auto shrink-0 font-display font-medium tracking-tight ${
              first ? "text-2xl text-accent-fg sm:text-[28px]" : top ? "text-xl text-sage-1 sm:text-2xl" : "text-lg"
            }`}
          >
            {dollars(row.total)}
          </span>
        </div>
        {business && row.description && <p className="mt-0.5 truncate text-[13px] text-muted">{row.description}</p>}
        <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-sage-4">
          <NicheIcon niche={row.niche} className="h-3.5 w-3.5 shrink-0" />
          <span className="shrink-0">{shortNiche(row.niche)}</span>
          {now !== null && (
            <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <span className="text-faint">·</span>
              {timeAgo(row.created_at, now)}
            </span>
          )}
          <span className="hidden text-faint sm:inline">·</span>
          <span className="hidden min-w-0 truncate sm:inline">{domain}</span>
          <span className="hidden text-faint sm:inline">·</span>
          <span className="num hidden shrink-0 sm:inline">{row.clicks.toLocaleString("en-US")} clicks</span>
          <span className="text-faint">·</span>
          <Link
            href={listingPath(row)}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 font-medium text-sage-3 transition hover:text-accent-fg"
          >
            details
          </Link>

          {/* Touch screens can't hover, so they get a small button instead. */}
          {price !== null && (
            <button
              type="button"
              onClick={claim}
              aria-label={`Claim rank ${row.rank} for ${dollars(price)}`}
              className={`num ml-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition active:scale-95 [@media(hover:hover)]:hidden ${
                first ? "bg-accent text-accent-ink" : "border border-chip-line bg-soft text-sage-2"
              }`}
            >
              Claim · {dollars(price)}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
