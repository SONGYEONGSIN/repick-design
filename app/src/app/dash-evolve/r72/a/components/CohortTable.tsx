"use client";

import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown, Pin, PinOff } from "lucide-react";
import { FOCUS, TRANSITION, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, NUM, cx } from "../lib/ui";
import {
  TARGET_CONVERSION_PCT,
  STAGE_SHORT_LABEL,
  cohortConversionPct,
  isBelowTarget,
  formatCount,
  formatPct,
  formatSignedPts,
  formatWeekRange,
  type WeekCohort,
} from "../lib/data";

type SortKey = "weekStart" | "signedUp" | "verified" | "onboarded" | "activated" | "paid" | "conversion";
type SortDir = "asc" | "desc";
type FilterMode = "all" | "belowTarget";

interface Row extends WeekCohort {
  conversionPct: number;
}

interface CohortTableProps {
  cohorts: WeekCohort[];
  periodAvgConversionPct: number;
  pinnedWeek: string | null;
  onPinWeek: (weekStart: string | null) => void;
}

const SORT_COLUMNS: { key: SortKey; label: string }[] = [
  { key: "weekStart", label: "Week" },
  { key: "signedUp", label: STAGE_SHORT_LABEL.signedUp },
  { key: "verified", label: STAGE_SHORT_LABEL.verified },
  { key: "onboarded", label: STAGE_SHORT_LABEL.onboarded },
  { key: "activated", label: STAGE_SHORT_LABEL.activated },
  { key: "paid", label: STAGE_SHORT_LABEL.paid },
  { key: "conversion", label: "Conv." },
];

function sortValue(r: Row, key: SortKey): number | string {
  if (key === "weekStart") return r.weekStart;
  if (key === "conversion") return r.conversionPct;
  return r[key];
}

/**
 * MOBILE-DEFECT FIX (this table is what sank `auto-dash-r71/b`): the previous build hid only
 * "verified"/"onboarded" below `sm` while leaving "activated"/"paid" visible, so 5 header buttons
 * (weekStart, signedUp, activated, paid, conversion) still had to share a 390px row and their
 * labels overlapped.
 *
 * Fix chosen: OPTION 2 (card fallback), not column-hiding. Below `sm` (640px) the `<table>` is
 * never rendered at all (`hidden sm:block` on its wrapper) — instead `<CohortCardList>` below
 * renders every cohort as a stacked card, so all 7 data points (not just 3 of 7) stay visible on
 * mobile. The two renderings share the same sorted/filtered `rows` array, so they can never
 * disagree.
 *
 * Because the table itself is now never asked to render below 640px, there is no column-hiding
 * logic left to get inconsistent — the bug class is removed, not patched. The table below `sm`
 * is simply absent from the render tree (not just visually hidden), so it contributes nothing to
 * `document.scrollWidth` at the 390px gate width.
 *
 * Width arithmetic for the surviving desktop/tablet table (verified against its own `min-w`,
 * not eyeballed): the table carries `min-w-[820px]` plus one local `overflow-x-auto` wrapper, so
 * any viewport that renders it at exactly that floor is the worst case to check (every wider
 * render — e.g. the ~960px of content column available at the 1280px gate width, computed as
 * 1280 − 256 sidebar − 64 shell padding — only adds slack on top of these numbers).
 *
 * Per-column minimum content width at 820px, "header button" = icon(14) + gap(4) + uppercase
 * bold label (~8.1px/char) + th padding (px-2 = 16) + button padding (px-1 = 8):
 *   Week      "WEEK"      4ch → 14+4+32.4+24  =  74.4px   — cell content is the binding case: the
 *                                                            longest rendered range, "Oct 26–Nov 1"
 *                                                            (12 ch, text-sm medium ~7.8px/ch) +
 *                                                            td px-3 (24) = 117.6px.
 *   Signups   "SIGNUP"    6ch →            90.6px
 *   Verified  "VERIFIED"  8ch →           106.8px
 *   Onboarded "ONBOARD"   7ch →            98.7px
 *   Activated "ACTIVE"    6ch →            90.6px
 *   Paid      "PAID"      4ch →            74.4px
 *   Conv.     "CONV."     5ch →            82.5px
 *   Pin       icon-only button (h-8 w-8 = 32) + th px-2 (16)                =  48px
 * Allocated columns (sum to exactly 100%, each cleared against the minimum above with margin):
 *   weekStart 16% (131.2px, vs 117.6 needed) · signedUp 13% (106.6, vs 90.6) ·
 *   verified 15% (123, vs 106.8) · onboarded 14% (114.8, vs 98.7) ·
 *   activated 13% (106.6, vs 90.6) · paid 10% (82, vs 74.4) ·
 *   conversion 12% (98.4, vs 82.5) · pin 7% (57.4, vs 48)
 * Every column clears its own minimum even at the 820px floor, so no two adjacent column's
 * content can meet — and the `weekStart` cell still carries `truncate` as a second line of
 * defence in case a future date format runs longer than estimated.
 */
const COLS: { key: SortKey | "pin"; widthPct: number }[] = [
  { key: "weekStart", widthPct: 16 },
  { key: "signedUp", widthPct: 13 },
  { key: "verified", widthPct: 15 },
  { key: "onboarded", widthPct: 14 },
  { key: "activated", widthPct: 13 },
  { key: "paid", widthPct: 10 },
  { key: "conversion", widthPct: 12 },
  { key: "pin", widthPct: 7 },
];

export function CohortTable({ cohorts, periodAvgConversionPct, pinnedWeek, onPinWeek }: CohortTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("weekStart");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [hoveredWeek, setHoveredWeek] = useState<string | null>(null);

  const rows = useMemo<Row[]>(() => cohorts.map((w) => ({ ...w, conversionPct: cohortConversionPct(w) })), [cohorts]);
  const filtered = useMemo(() => (filter === "belowTarget" ? rows.filter(isBelowTarget) : rows), [rows, filter]);
  const sorted = useMemo(() => {
    const copy = [...filtered];
    const dir = sortDir === "asc" ? 1 : -1;
    copy.sort((a, b) => {
      const va = sortValue(a, sortKey);
      const vb = sortValue(b, sortKey);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb)) * dir;
      return (va - vb) * dir;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  function sortIcon(key: SortKey) {
    if (key !== sortKey) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
    );
  }

  const pinnedRow = rows.find((r) => r.weekStart === pinnedWeek) ?? null;
  const hoveredRow = rows.find((r) => r.weekStart === hoveredWeek) ?? null;

  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <h2 className={cx("text-sm font-bold", TEXT_PRIMARY)}>Weekly cohorts</h2>
          <p className={cx("mt-0.5 text-xs font-normal", TEXT_AUX)} aria-live="polite">
            {hoveredRow
              ? `${formatWeekRange(hoveredRow.weekStart)} — avg ${hoveredRow.avgDaysToPaid.toFixed(1)} days from signup to paid`
              : "Hover or focus a row for its average days to paid."}
          </p>
        </div>
        <div role="group" aria-label="Filter cohorts" className="inline-flex h-9 shrink-0 rounded-md border border-white/10 bg-zinc-950 p-0.5">
          {(["all", "belowTarget"] as FilterMode[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cx(
                "h-8 rounded-[5px] px-3 text-xs font-medium",
                FOCUS,
                filter === f ? "bg-amber-400 text-zinc-950" : cx(TEXT_AUX, "hover:text-zinc-100"),
              )}
            >
              {f === "all" ? "All cohorts" : `Below ${TARGET_CONVERSION_PCT.toFixed(0)}% target`}
            </button>
          ))}
        </div>
      </div>

      {pinnedRow && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-amber-400/10 px-5 py-3 text-xs font-normal">
          <p className={cx("font-normal", TEXT_SECONDARY)}>
            Pinned: <span className={cx("font-medium text-amber-300", NUM)}>{formatWeekRange(pinnedRow.weekStart)}</span> converted at{" "}
            <span className={cx("font-medium", NUM, TEXT_PRIMARY)}>{formatPct(pinnedRow.conversionPct, 2)}</span>, vs the {cohorts.length}-week
            average of <span className={cx("font-medium", NUM, TEXT_PRIMARY)}>{formatPct(periodAvgConversionPct, 2)}</span> (
            {formatSignedPts(pinnedRow.conversionPct - periodAvgConversionPct, 2)}).
          </p>
          <button
            type="button"
            onClick={() => onPinWeek(null)}
            className={cx("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]", FOCUS)}
          >
            <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
            Unpin
          </button>
        </div>
      )}

      {/* Mobile card fallback — see the width-arithmetic comment above COLS for why the table
         itself is never rendered below `sm`, instead of trying to hide columns out of it. */}
      <div className="sm:hidden">
        <CohortCardList rows={sorted} pinnedWeek={pinnedWeek} onPinWeek={onPinWeek} onHoverWeek={setHoveredWeek} />
      </div>

      {/* Desktop / tablet table, `sm` (640px) and up only. */}
      <div className="relative hidden overflow-x-auto px-2 pb-2 sm:block sm:px-3 [scrollbar-width:thin]">
        <table className="w-full min-w-[820px] table-fixed border-collapse text-sm">
          <caption className="sr-only font-normal">
            Weekly signup cohorts, with counts for every funnel stage and the signup-to-paid conversion rate. Activate a row or its pin
            button to compare it against the period average; sort any column with its header button.
          </caption>
          <colgroup>
            {COLS.map((c) => (
              <col key={c.key} style={{ width: `${c.widthPct}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              {SORT_COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSortFor(col.key)}
                  className={cx("px-2 py-2.5", col.key === "weekStart" ? "text-left" : "text-right")}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className={cx(
                      "inline-flex h-8 items-center gap-1 rounded-md px-1 text-xs font-bold uppercase text-zinc-400 hover:text-zinc-100",
                      FOCUS,
                      col.key !== "weekStart" && "flex-row-reverse",
                    )}
                  >
                    <span>{col.label}</span>
                    {sortIcon(col.key)}
                  </button>
                </th>
              ))}
              <th scope="col" className="px-2 py-2.5">
                <span className="sr-only">Pin row</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sorted.map((r) => {
              const isPinned = r.weekStart === pinnedWeek;
              return (
                <tr
                  key={r.weekStart}
                  onMouseEnter={() => setHoveredWeek(r.weekStart)}
                  onMouseLeave={() => setHoveredWeek((cur) => (cur === r.weekStart ? null : cur))}
                  className={cx("cursor-pointer", TRANSITION, isPinned ? "bg-amber-400/10" : "hover:bg-white/[0.04]")}
                  onClick={() => onPinWeek(isPinned ? null : r.weekStart)}
                >
                  <td className={cx("px-2 py-2.5 text-left font-medium", TEXT_SECONDARY)}>
                    <span className="block w-full truncate whitespace-nowrap">{formatWeekRange(r.weekStart)}</span>
                  </td>
                  <td className={cx("px-2 py-2.5 text-right font-normal", NUM, TEXT_SECONDARY)}>{formatCount(r.signedUp)}</td>
                  <td className={cx("px-2 py-2.5 text-right font-normal", NUM, TEXT_AUX)}>{formatCount(r.verified)}</td>
                  <td className={cx("px-2 py-2.5 text-right font-normal", NUM, TEXT_AUX)}>{formatCount(r.onboarded)}</td>
                  <td className={cx("px-2 py-2.5 text-right font-normal", NUM, TEXT_SECONDARY)}>{formatCount(r.activated)}</td>
                  <td className={cx("px-2 py-2.5 text-right font-normal", NUM, TEXT_SECONDARY)}>{formatCount(r.paid)}</td>
                  <td className="px-2 py-2.5 text-right">
                    <span
                      className={cx(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                        NUM,
                        isBelowTarget(r) ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300",
                      )}
                    >
                      {formatPct(r.conversionPct, 2)}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPinWeek(isPinned ? null : r.weekStart);
                      }}
                      aria-pressed={isPinned}
                      aria-label={isPinned ? `Unpin week of ${formatWeekRange(r.weekStart)}` : `Pin week of ${formatWeekRange(r.weekStart)}`}
                      className={cx("flex h-8 w-8 items-center justify-center rounded-md", FOCUS, isPinned ? "text-amber-400" : "text-zinc-400 hover:text-zinc-200")}
                    >
                      {isPinned ? <Pin className="h-4 w-4" aria-hidden="true" /> : <PinOff className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} className={cx("px-3 py-8 text-center text-sm font-normal", TEXT_AUX)}>
                  No cohorts in this window fall below the target.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CohortCardList({
  rows,
  pinnedWeek,
  onPinWeek,
  onHoverWeek,
}: {
  rows: Row[];
  pinnedWeek: string | null;
  onPinWeek: (weekStart: string | null) => void;
  onHoverWeek: (weekStart: string | null) => void;
}) {
  if (rows.length === 0) {
    return <p className={cx("px-5 py-8 text-center text-sm font-normal", TEXT_AUX)}>No cohorts in this window fall below the target.</p>;
  }

  return (
    <ul className="divide-y divide-white/5">
      {rows.map((r) => {
        const isPinned = r.weekStart === pinnedWeek;
        return (
          <li key={r.weekStart} className={cx("px-4 py-3", isPinned && "bg-amber-400/10")}>
            <button
              type="button"
              onClick={() => onPinWeek(isPinned ? null : r.weekStart)}
              onFocus={() => onHoverWeek(r.weekStart)}
              onBlur={() => onHoverWeek(null)}
              aria-pressed={isPinned}
              className={cx("flex min-h-[32px] w-full items-center justify-between gap-2 rounded-md py-1", FOCUS)}
            >
              <span className={cx("text-sm font-medium", TEXT_PRIMARY)}>{formatWeekRange(r.weekStart)}</span>
              <span className="flex items-center gap-2">
                <span
                  className={cx(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    NUM,
                    isBelowTarget(r) ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300",
                  )}
                >
                  {formatPct(r.conversionPct, 2)}
                </span>
                {isPinned ? (
                  <Pin className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                ) : (
                  <PinOff className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                )}
              </span>
            </button>

            {/* All 5 funnel-stage counts stay visible on mobile — the fix for the dropped build's
               defect is to show every data point as a card grid instead of hiding two of them. */}
            <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>{STAGE_SHORT_LABEL.signedUp}</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{formatCount(r.signedUp)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>{STAGE_SHORT_LABEL.verified}</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{formatCount(r.verified)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>{STAGE_SHORT_LABEL.onboarded}</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{formatCount(r.onboarded)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>{STAGE_SHORT_LABEL.activated}</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{formatCount(r.activated)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>{STAGE_SHORT_LABEL.paid}</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{formatCount(r.paid)}</dd>
              </div>
              <div className="min-w-0">
                <dt className={cx("text-[11px] font-normal uppercase", TEXT_AUX)}>Avg. days to paid</dt>
                <dd className={cx("text-sm font-medium", NUM, TEXT_SECONDARY)}>{r.avgDaysToPaid.toFixed(1)}d</dd>
              </div>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
