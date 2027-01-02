"use client";

import { ChevronsLeftRight, Equal, Gauge, GripVertical, History, Lock, Sparkles, TrendingDown } from "lucide-react";
import {
  DIVIDER_MAX,
  DIVIDER_MIN,
  FACTOR_LABEL,
  FACTOR_ORDER,
  LISTING_A,
  LISTING_B,
  LISTING_BY_SIDE,
  conditionIndex,
  discountPercent,
  type CompareResult,
  type ComparisonListing,
} from "./data";

function VerdictLine({ result }: { result: CompareResult }) {
  if (result.leader === "tie") {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
        <Equal aria-hidden className="h-4 w-4 text-[#A78BFA]" />
        Dead even at <span className="tabular-nums">{result.scoreA}</span> pts each — widen either
        side to break the tie.
      </p>
    );
  }
  const leader = LISTING_BY_SIDE[result.leader];
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
      <ChevronsLeftRight aria-hidden className="h-4 w-4 text-[#A78BFA]" />
      {leader.name} leads by <span className="tabular-nums">{result.diff}</span> pts right now.
    </p>
  );
}

function FactorRow({
  factorIndex,
  listing,
  unlocked,
}: {
  factorIndex: number;
  listing: ComparisonListing;
  unlocked: boolean;
}) {
  const key = FACTOR_ORDER[factorIndex];
  const points = listing.points[key];

  if (!unlocked) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-white/10 px-3 py-2 text-xs text-zinc-400">
        <Lock aria-hidden className="h-3.5 w-3.5 shrink-0" />
        <span>{FACTOR_LABEL[key]} is still locked — widen this panel to reveal it.</span>
      </div>
    );
  }

  if (key === "price") {
    const discount = discountPercent(listing);
    return (
      <div className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/[0.07] px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
          <TrendingDown aria-hidden className="h-3.5 w-3.5" />
          Price &amp; discount
        </p>
        <p className="mt-1 tabular-nums text-sm text-zinc-300">
          <span className="line-through">${listing.originalPrice.toLocaleString("en-US")}</span>{" "}
          <span className="font-semibold text-white">${listing.resalePrice.toLocaleString("en-US")}</span>{" "}
          <span className="text-white">({discount}% off)</span>
        </p>
        <p className="mt-0.5 tabular-nums text-xs text-zinc-400">+{points} pts toward the verdict</p>
      </div>
    );
  }

  if (key === "condition") {
    return (
      <div className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/[0.07] px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
          <Gauge aria-hidden className="h-3.5 w-3.5" />
          Condition breakdown
        </p>
        <ul className="mt-1 space-y-0.5">
          {listing.conditionSubscores.map((s) => (
            <li key={s.label} className="flex items-center justify-between text-xs text-zinc-300">
              <span>{s.label}</span>
              <span className="tabular-nums">{s.score}/{s.max}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 tabular-nums text-xs text-zinc-400">
          Grade: <span className="font-semibold text-white">{listing.conditionGrade}</span>{" "}
          ({conditionIndex(listing)}% index) &middot; +{points} pts
        </p>
      </div>
    );
  }

  if (key === "verification") {
    return (
      <div className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/[0.07] px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
          <History aria-hidden className="h-3.5 w-3.5" />
          Verification history
        </p>
        <ul className="mt-1 space-y-1">
          {listing.verification.map((v) => (
            <li key={v.label} className="text-xs leading-[1.5] text-zinc-300">
              <span className="font-semibold text-white">{v.label}.</span> {v.detail}
            </li>
          ))}
        </ul>
        <p className="mt-1 tabular-nums text-xs text-zinc-400">+{points} pts</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/[0.07] px-3 py-2">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
        <Sparkles aria-hidden className="h-3.5 w-3.5" />
        AI match reasoning
      </p>
      <ul className="mt-1 space-y-0.5">
        {listing.matchTags.map((tag) => (
          <li key={tag} className="text-xs leading-[1.5] text-zinc-300">
            &middot; {tag}
          </li>
        ))}
      </ul>
      <p className="mt-1 tabular-nums text-xs text-zinc-400">+{points} pts</p>
    </div>
  );
}

function Panel({
  side,
  listing,
  tier,
  score,
  leading,
}: {
  side: "a" | "b";
  listing: ComparisonListing;
  tier: number;
  score: number;
  leading: boolean;
}) {
  return (
    <div className="min-w-0 pb-2">
      <div className={`flex items-baseline justify-between gap-2 border-b pb-2 ${leading ? "border-[#7C3AED]/50" : "border-white/10"}`}>
        <h3 className="min-w-0 truncate text-sm font-semibold text-white">
          {listing.name}
          {side === "a" ? " (A)" : " (B)"}
        </h3>
        <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-300">
          {score} pts
        </span>
      </div>
      <div className="mt-2 space-y-2">
        {FACTOR_ORDER.map((_, i) => (
          <FactorRow key={FACTOR_ORDER[i]} factorIndex={i} listing={listing} unlocked={i < tier} />
        ))}
      </div>
    </div>
  );
}

export default function ValueCompare({
  divider,
  onDividerChange,
  result,
}: {
  divider: number;
  onDividerChange: (value: number) => void;
  result: CompareResult;
}) {
  const verdictText =
    result.leader === "tie"
      ? `dead even at ${result.scoreA} points each`
      : `${LISTING_BY_SIDE[result.leader].name} leads by ${result.diff} points`;

  return (
    <div>
      <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-5">
        <div
          className="grid min-w-0 gap-3 sm:gap-5"
          style={{ gridTemplateColumns: `minmax(0,${result.widthA}fr) minmax(0,${result.widthB}fr)` }}
        >
          <Panel side="a" listing={LISTING_A} tier={result.tierA} score={result.scoreA} leading={result.leader === "a"} />
          <Panel side="b" listing={LISTING_B} tier={result.tierB} score={result.scoreB} leading={result.leader === "b"} />
        </div>

        {/* Visual divider glyph, purely decorative — the real control is the range input below,
            which spans the same box so dragging anywhere in this panel moves it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-3 flex w-0 items-center sm:inset-y-5"
          style={{ left: `${result.widthA}%` }}
        >
          <div className="-translate-x-1/2 rounded-full bg-[#7C3AED] p-1.5 shadow-lg shadow-black/40">
            <GripVertical aria-hidden className="h-4 w-4 text-white" />
          </div>
        </div>

        <input
          type="range"
          min={DIVIDER_MIN}
          max={DIVIDER_MAX}
          step={1}
          value={divider}
          onChange={(e) => onDividerChange(Number(e.target.value))}
          aria-label="Balance of detail between Listing A and Listing B"
          aria-valuetext={`${result.widthA}% of the space goes to ${LISTING_A.name}, ${result.widthB}% to ${LISTING_B.name}. ${verdictText}.`}
          className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none bg-transparent outline-[#A78BFA] outline-offset-2 focus-visible:outline-2 [&::-moz-range-thumb]:h-10 [&::-moz-range-thumb]:w-10 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-10 [&::-webkit-slider-thumb]:w-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
        />
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <VerdictLine result={result} />
        <p className="text-xs text-zinc-400">
          {result.tierA === result.tierB ? (
            <>
              Comparing on <span className="tabular-nums font-semibold text-white">{result.tierA}</span> of 4 signals
            </>
          ) : (
            <>
              Comparing on <span className="tabular-nums font-semibold text-white">{Math.min(result.tierA, result.tierB)}</span>
              –<span className="tabular-nums font-semibold text-white">{Math.max(result.tierA, result.tierB)}</span> of 4 signals
            </>
          )}
        </p>
      </div>
    </div>
  );
}
