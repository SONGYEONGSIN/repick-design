"use client";

import { CheckCircle2, Clock, PinOff, TriangleAlert } from "lucide-react";
import { MATCH_RATE_TREND_14D, REVIEW_QUEUE, TOTALS } from "./data";
import { ACCENT_SUBTLE, HAIRLINE, FOCUS, INK_FAINT, INK_PRIMARY, MOTION, NUM, cls } from "./theme";
import { Eyebrow, TrendLine } from "./kit";

export default function HeroStrip({ pinnedId, onUnpin }: { pinnedId: string | null; onUnpin: () => void }) {
  const pinned = REVIEW_QUEUE.find((q) => q.id === pinnedId) ?? null;

  return (
    <section aria-labelledby="hero-heading" className={cls("rounded-2xl border p-5 sm:p-6", HAIRLINE, "bg-zinc-900 shadow-sm shadow-black/20")}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* North-star figure, woven with inline supporting stats in the same band
            rather than a separate 4-card KPI row beneath it. */}
        <div className="flex flex-col gap-1.5">
          <Eyebrow>Grade match rate · last 7 days</Eyebrow>
          <div className="flex flex-wrap items-end gap-3">
            <h1 id="hero-heading" className={cls("text-5xl font-semibold tracking-tight sm:text-6xl", NUM, INK_PRIMARY)}>
              {TOTALS.matchRate.toFixed(1)}%
            </h1>
            <span className="mb-2 flex items-center gap-1.5">
              <TrendLine values={MATCH_RATE_TREND_14D} ariaLabel={`14-day match rate trend, from ${MATCH_RATE_TREND_14D[0]}% to ${MATCH_RATE_TREND_14D[MATCH_RATE_TREND_14D.length - 1]}%`} />
              <span className="text-xs font-medium text-emerald-400">+1.4pt / 14d</span>
            </span>
          </div>
          <p className={cls("max-w-md text-sm font-normal leading-relaxed", INK_FAINT)}>
            Share of resolved reviews where the AI&rsquo;s initial condition grade matched QA&rsquo;s verified grade with no override.
          </p>
        </div>

        {/* Inline stat chips — woven into the hero band itself, not a separate card grid. */}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:w-auto lg:shrink-0">
          <div>
            <dt className={cls("text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>Resolved reviews</dt>
            <dd className={cls("mt-1 text-xl font-semibold", NUM, INK_PRIMARY)}>{TOTALS.resolved.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt className={cls("text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>Pending QA</dt>
            <dd className={cls("mt-1 text-xl font-semibold", NUM, INK_PRIMARY)}>{TOTALS.pending.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt className={cls("text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>Overridden</dt>
            <dd className={cls("mt-1 flex items-baseline gap-1 text-xl font-semibold", NUM, INK_PRIMARY)}>
              {TOTALS.overridden.toLocaleString("en-US")}
              <span className={cls("text-xs font-normal", INK_FAINT)}>5.8%</span>
            </dd>
          </div>
          <div>
            <dt className={cls("text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>Items graded</dt>
            <dd className={cls("mt-1 text-xl font-semibold", NUM, INK_PRIMARY)}>{TOTALS.total.toLocaleString("en-US")}</dd>
          </div>
        </dl>
      </div>

      {/* Selection axis #1 (persisting, click-driven from the queue table): pins a
          single item whose status this chip shows. It touches nothing else on the
          page — not the chart, not the category panel — and survives a category
          or chart interaction untouched. */}
      <div className={cls("mt-5 flex items-center gap-3 rounded-xl border px-3.5 py-2.5", HAIRLINE, "bg-white/[0.03]")}>
        {pinned ? (
          <>
            <span className={cls("grid h-8 w-8 shrink-0 place-items-center rounded-lg", ACCENT_SUBTLE)}>
              {pinned.status === "disputed" ? <TriangleAlert size={15} aria-hidden="true" /> : pinned.status === "escalated" ? <Clock size={15} aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-normal text-zinc-300">
              <span className={cls("font-medium", NUM, INK_PRIMARY)}>Pinned · {pinned.id}</span> — {pinned.itemName} · AI grade {pinned.aiGrade} ·{" "}
              {pinned.slaHours < 0 ? <span className="font-medium text-rose-300">{Math.abs(pinned.slaHours)}h over SLA</span> : <span className="font-medium text-zinc-300">due in {pinned.slaHours}h</span>}
            </p>
            <button
              type="button"
              onClick={onUnpin}
              className={cls("flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium", "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50", MOTION, FOCUS)}
            >
              <PinOff size={13} aria-hidden="true" />
              Unpin
            </button>
          </>
        ) : (
          <p className={cls("text-sm font-normal", INK_FAINT)}>No item pinned — select a row in the review queue below to pin its status here.</p>
        )}
      </div>
    </section>
  );
}
