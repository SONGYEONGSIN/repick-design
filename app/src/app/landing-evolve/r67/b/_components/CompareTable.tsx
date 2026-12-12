"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Trophy, X } from "lucide-react";
import type { Product } from "../data";
import { discountPercent, formatRating, formatUSD } from "../lib/compare";
import { caption as captionClass, focusRing } from "../lib/ui";

interface CompareTableProps {
  selected: Product[];
  bestPick: Product | null;
  onRemove: (id: string) => void;
}

interface RowDef {
  key: string;
  label: string;
  render: (p: Product) => string;
}

const CORE_ROWS: RowDef[] = [
  { key: "match", label: "Match to your list", render: (p) => `${p.matchPercent}%` },
  { key: "grade", label: "Condition grade", render: (p) => p.conditionGrade },
  { key: "price", label: "Price now", render: (p) => formatUSD(p.price) },
  { key: "drop", label: "Price drop", render: (p) => `${discountPercent(p)}%` },
];

const cellTransition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

export default function CompareTable({ selected, bestPick, onRemove }: CompareTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });
  const [showDetail, setShowDetail] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const cellMotion = prefersReducedMotion
    ? { transition: { duration: 0 }, layout: false as const }
    : { transition: cellTransition, layout: true as const };

  const updateFade = () => {
    const el = scrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    setFade({
      left: hasOverflow && el.scrollLeft > 4,
      right: hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4,
    });
  };

  useEffect(() => {
    updateFade();
    window.addEventListener("resize", updateFade);
    return () => window.removeEventListener("resize", updateFade);
    // selected.length changes column count, which can change overflow state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected.length]);

  if (selected.length === 0) {
    return (
      <div
        id="compare-table"
        className="flex flex-col items-center gap-2 rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 text-center"
      >
        <p className="font-extrabold text-base text-zinc-700">The tray is empty.</p>
        <p className="max-w-[26rem] font-normal text-sm leading-relaxed text-zinc-600">
          Add two or more pieces below and their numbers will line up here, column by column.
        </p>
        <a
          href="#tray-grid"
          className={["mt-1 font-semibold text-xs text-amber-700 underline underline-offset-2", focusRing].join(" ")}
        >
          Jump to the pieces
        </a>
      </div>
    );
  }

  if (selected.length === 1) {
    const only = selected[0];
    return (
      <div id="compare-table" className="rounded-md border border-zinc-200 bg-white px-5 py-6">
        <p className="font-extrabold text-base text-zinc-800">
          {only.name} is in the tray alone.
        </p>
        <p className="mt-1 max-w-[28rem] font-normal text-sm leading-relaxed text-zinc-500">
          One column doesn&rsquo;t compare to anything. Add a second piece to turn this into a
          real row of numbers — {only.matchPercent}% match, grade {only.conditionGrade}, and{" "}
          {formatUSD(only.price)} so far.
        </p>
      </div>
    );
  }

  return (
    <div id="compare-table" className="flex flex-col gap-3">
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateFade}
          className="overflow-x-auto rounded-md border border-zinc-200 bg-white"
        >
          <table className="w-full border-collapse text-left">
            <caption className="sr-only relative">
              Live comparison of {selected.length} selected secondhand pieces across match
              score, condition grade, price, and price drop from retail.
            </caption>
            <thead>
              <tr className="border-b border-zinc-200">
                <th scope="col" className="w-[92px] px-3 py-3 font-semibold text-[11px] uppercase tracking-[0.16em] text-zinc-500 sm:w-[128px]">
                  Attribute
                </th>
                <AnimatePresence initial={false}>
                  {selected.map((p) => (
                    <motion.th
                      key={p.id}
                      scope="col"
                      {...cellMotion}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="min-w-[88px] px-2.5 py-2.5 align-top font-extrabold text-zinc-900 sm:min-w-[108px]"
                    >
                      {bestPick?.id === p.id && selected.length > 1 && (
                        <span className="mb-1 inline-flex items-center gap-1 rounded-sm bg-amber-50 px-1.5 py-0.5 font-semibold text-[9px] uppercase tracking-[0.16em] text-amber-700">
                          <Trophy aria-hidden className="h-2.5 w-2.5" />
                          Best pick
                        </span>
                      )}
                      <p className="text-[12px] leading-snug sm:text-sm">{p.name}</p>
                      <button
                        type="button"
                        onClick={() => onRemove(p.id)}
                        aria-label={`Remove ${p.name} from compare`}
                        className={[
                          "mt-1.5 inline-flex items-center gap-1 rounded-sm border border-zinc-300 px-1.5 py-1 font-semibold text-[10px] uppercase tracking-[0.16em] text-zinc-500 hover:border-amber-600 hover:text-amber-700",
                          focusRing,
                        ].join(" ")}
                      >
                        <X aria-hidden className="h-2.5 w-2.5" strokeWidth={2.5} />
                        Remove
                      </button>
                    </motion.th>
                  ))}
                </AnimatePresence>
              </tr>
            </thead>
            <tbody>
              {CORE_ROWS.map((row) => (
                <tr key={row.key} className="border-b border-zinc-100 last:border-0">
                  <th scope="row" className="px-3 py-2.5 font-semibold text-[11px] text-zinc-500 sm:text-xs">
                    {row.label}
                  </th>
                  <AnimatePresence initial={false}>
                    {selected.map((p) => (
                      <motion.td
                        key={p.id}
                        {...cellMotion}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="px-2.5 py-2.5 font-extrabold text-[13px] tabular-nums tracking-[0.12em] text-zinc-800 sm:text-sm"
                      >
                        {row.render(p)}
                      </motion.td>
                    ))}
                  </AnimatePresence>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Scroll-position-aware fade hints — only rendered once the table actually overflows. */}
        <div
          aria-hidden
          className={[
            "pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white to-transparent transition-opacity duration-150",
            fade.left ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        <div
          aria-hidden
          className={[
            "pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent transition-opacity duration-150",
            fade.right ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowDetail((v) => !v)}
        aria-expanded={showDetail}
        aria-controls="compare-detail-panel"
        className={["flex w-fit items-center gap-1.5 self-start font-semibold text-xs text-zinc-600 hover:text-amber-700", focusRing, "rounded-sm px-1"].join(" ")}
      >
        <ChevronDown
          aria-hidden
          className={["h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none", showDetail ? "rotate-180" : ""].join(" ")}
        />
        {showDetail ? "Show fewer details" : "Show seller, rating and age for each"}
      </button>

      <AnimatePresence initial={false}>
        {showDetail && (
          <motion.div
            id="compare-detail-panel"
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {selected.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-3"
              >
                <p className="font-semibold text-[10px] uppercase tracking-[0.16em] text-zinc-600">
                  {p.name}
                </p>
                <dl className="flex flex-col gap-1.5">
                  <div className="flex justify-between gap-2">
                    <dt className="font-normal text-xs text-zinc-600">Seller</dt>
                    <dd className="font-semibold text-xs text-zinc-700">{p.sellerName}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-normal text-xs text-zinc-600">Rating</dt>
                    <dd className="font-semibold text-xs text-zinc-700">
                      {formatRating(p.sellerRating)}/5 &middot; {p.sellerReviews}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-normal text-xs text-zinc-600">Ships from</dt>
                    <dd className="font-semibold text-xs text-zinc-700">{p.shipsFrom}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-normal text-xs text-zinc-600">Time in use</dt>
                    <dd className="font-semibold text-xs text-zinc-700">{p.yearsInUse} yrs</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="font-normal text-xs text-zinc-600">Original retail</dt>
                    <dd className="font-semibold text-xs text-zinc-700">{formatUSD(p.retailPrice)}</dd>
                  </div>
                </dl>
                <p className="font-normal text-[11px] leading-snug text-zinc-600">{p.conditionNote}</p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <p className={[captionClass, "text-zinc-500"].join(" ")}>Updated the moment you add or remove a piece</p>
    </div>
  );
}
