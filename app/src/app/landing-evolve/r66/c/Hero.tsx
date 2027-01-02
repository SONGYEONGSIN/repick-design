"use client";

import { useRef } from "react";
import { ArrowRight, Check, AlertTriangle } from "lucide-react";
import { RISK_CATEGORIES, reportFor, clearCount, type RiskCategory } from "./data";

interface HeroProps {
  category: RiskCategory;
  onSelect: (c: RiskCategory) => void;
}

/**
 * Hero renders the headline, the risk-category selector AND the per-listing drill panel for
 * the pool of five bags in one grid — the product and its proof never leave the hero's own
 * component. Every clear/flagged row below is `reportFor(category)` recomputed on this render;
 * nothing is a separate hardcoded figure.
 */
export function Hero({ category, onSelect }: HeroProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const report = reportFor(category);
  const clear = clearCount(category);
  const categoryMeta = RISK_CATEGORIES.find((c) => c.id === category)!;
  const topClear = report.find((r) => r.clear) ?? report[0];

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = (index + dir + RISK_CATEGORIES.length) % RISK_CATEGORIES.length;
    onSelect(RISK_CATEGORIES[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="relative overflow-hidden bg-white px-4 pt-7 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-10 lg:pt-14">
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-5 flex items-center justify-between sm:mb-7">
          <span className="text-[15px] font-bold tracking-[-0.02em] text-zinc-900">repick</span>
          <a
            href="#closing-cta"
            className="hidden rounded-full border border-zinc-300 px-3.5 py-1.5 text-[13px] font-medium text-zinc-700 hover:border-sky-700 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:inline-flex"
          >
            See the clear listings
          </a>
        </div>

        <div className="grid gap-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-sky-700">
              Drill into one risk at a time
            </p>
            <h1 className="mt-2.5 text-[clamp(2.1rem,7.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.02em] text-zinc-900">
              Pick a risk category. See exactly who&rsquo;s clear.
            </h1>
            <p className="mt-3.5 max-w-[30rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
              Every repick bag is inspected against four categories. Select one
              below and the panel — and every listing&rsquo;s status — updates
              to show that category only.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#closing-cta"
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-700 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                Open the clearest listing
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <p aria-live="polite" className="text-[12px] font-medium text-zinc-600">
                <span className="text-zinc-900">{clear} of 5</span> bags clear on{" "}
                <span className="text-zinc-900">{categoryMeta.label.toLowerCase()}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
              <div
                role="tablist"
                aria-label="Risk category"
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {RISK_CATEGORIES.map((c, i) => {
                  const selected = c.id === category;
                  return (
                    <button
                      key={c.id}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${c.id}`}
                      aria-selected={selected}
                      aria-controls="risk-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => onSelect(c.id)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className={
                        "rounded-lg border px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 " +
                        (selected
                          ? "border-sky-700 bg-sky-700 text-white"
                          : "border-zinc-200 bg-white text-zinc-700 hover:border-sky-700 hover:text-sky-700")
                      }
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11.5px] font-normal text-zinc-500">
                {categoryMeta.description}
              </p>

              <div
                id="risk-panel"
                role="tabpanel"
                aria-labelledby={`tab-${category}`}
                className="mt-4 border-t border-zinc-200 pt-4"
              >
              <ol className="flex flex-col gap-1.5">
                {report.map((r) => (
                  <li
                    key={r.bag.id}
                    className={
                      "flex items-center gap-3 rounded-lg px-2.5 py-2 " +
                      (r.clear ? "bg-sky-50 ring-1 ring-sky-700" : "bg-white")
                    }
                  >
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zinc-800">
                      {r.bag.name}
                    </span>
                    <span
                      className={
                        "flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold " +
                        (r.clear ? "bg-sky-700 text-white" : "bg-zinc-200 text-zinc-700")
                      }
                    >
                      {r.clear ? (
                        <Check aria-hidden="true" className="size-3" />
                      ) : (
                        <AlertTriangle aria-hidden="true" className="size-3" />
                      )}
                      {r.clear ? "Clear" : "Flagged"}
                    </span>
                  </li>
                ))}
              </ol>
              {topClear.flag ? null : (
                <p className="mt-2 text-[11.5px] font-normal text-zinc-500">
                  Leading clear listing: {topClear.bag.name}
                </p>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
