"use client";

import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import {
  WEIGHT_MIN,
  WEIGHT_MAX,
  rankedSneakers,
  type Weights,
} from "./data";
import { RadarChart } from "./RadarChart";

interface HeroProps {
  weights: Weights;
  onChange: (next: Weights) => void;
}

const SLIDERS: { key: keyof Weights; label: string }[] = [
  { key: "price", label: "Price" },
  { key: "condition", label: "Condition" },
  { key: "speed", label: "Delivery" },
];

/**
 * Hero renders the headline, the priority-weight device (sliders + radar) AND the ranked pool
 * of five sneakers in one grid — the product and its proof never leave the hero's own
 * component, satisfying the "product in the hero" rule by construction. Every number here is
 * `fitScore(sneaker, weights)` recomputed on this render; nothing is a separate hardcoded figure.
 */
export function Hero({ weights, onChange }: HeroProps) {
  const ranked = rankedSneakers(weights);
  const top = ranked[0];

  function setWeight(key: keyof Weights, value: number) {
    onChange({ ...weights, [key]: value });
  }

  return (
    <section className="relative overflow-hidden bg-[#0B0B0F] px-4 pt-7 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-10 lg:pt-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle, #7ccf00 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-5 flex items-center justify-between sm:mb-7">
          <span className="text-[15px] font-bold tracking-[-0.02em] text-white">repick</span>
          <a
            href="#closing-cta"
            className="hidden rounded-full border border-zinc-700 px-3.5 py-1.5 text-[13px] font-medium text-zinc-300 hover:border-[#7ccf00] hover:text-[#7ccf00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00] sm:inline-flex"
          >
            See the top pick
          </a>
        </div>

        <div className="grid gap-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#7ccf00]">
              Weight it your way
            </p>
            <h1
              style={{ fontFamily: "var(--font-display-grotesk)" }}
              className="mt-2.5 text-[clamp(2.1rem,7.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.02em] text-white"
            >
              Three sliders. One real ranking of five sneakers.
            </h1>
            <p className="mt-3.5 max-w-[30rem] text-[15px] font-normal leading-[1.6] text-zinc-400">
              Drag what matters to you — price, condition, delivery speed — and
              repick&rsquo;s fit score recomputes every listing in the pool, live,
              right here. Nothing below is a fixed demo number.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#closing-cta"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#5ea500] px-5 py-2.5 text-[14px] font-bold text-[#0B0B0F] hover:bg-[#497d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00]"
              >
                Open the top pick
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <p
                aria-live="polite"
                className="text-[12px] font-medium text-zinc-400"
              >
                Right now:{" "}
                <span className="text-zinc-100">{top.sneaker.name}</span> leads at{" "}
                <span className="font-mono tabular-nums text-zinc-100">{top.score}</span> fit
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
              <fieldset className="m-0 grid gap-5 border-0 p-0 sm:grid-cols-[1fr_auto]">
                <legend className="col-span-full mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">
                  What matters most to you
                </legend>

                <div className="flex flex-col gap-4">
                  {SLIDERS.map((s) => (
                    <div key={s.key}>
                      <div className="flex items-baseline justify-between">
                        <label
                          htmlFor={`weight-${s.key}`}
                          className="text-[13px] font-medium text-zinc-300"
                        >
                          {s.label}
                        </label>
                        <span className="font-mono text-[12px] font-normal tabular-nums text-zinc-400">
                          {weights[s.key]}
                        </span>
                      </div>
                      <input
                        id={`weight-${s.key}`}
                        type="range"
                        min={WEIGHT_MIN}
                        max={WEIGHT_MAX}
                        value={weights[s.key]}
                        onChange={(e) => setWeight(s.key, Number(e.target.value))}
                        className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-[#7ccf00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00]"
                      />
                    </div>
                  ))}
                </div>

                <div className="mx-auto h-28 w-28 shrink-0 sm:h-32 sm:w-32">
                  <RadarChart weights={weights} />
                </div>
              </fieldset>

              <ol className="mt-5 flex flex-col gap-1.5 border-t border-zinc-800 pt-4">
                {ranked.map((r) => (
                  <li
                    key={r.sneaker.id}
                    className={
                      "flex items-center gap-3 rounded-lg px-2.5 py-2 " +
                      (r.rank === 1 ? "bg-[#1b2400] ring-1 ring-[#5ea500]" : "")
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="font-mono text-[11px] font-normal tabular-nums text-zinc-400"
                    >
                      {String(r.rank).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zinc-100">
                      {r.sneaker.name}
                    </span>
                    <span className="hidden items-center gap-1 text-[11px] font-normal text-zinc-400 sm:inline-flex">
                      Grade {r.sneaker.grade}
                    </span>
                    {r.sneaker.verified ? (
                      <ShieldCheck aria-hidden="true" className="hidden size-3.5 shrink-0 text-[#7ccf00] sm:block" />
                    ) : null}
                    <span className="flex shrink-0 items-center gap-1 font-mono text-[13px] font-bold tabular-nums text-zinc-100">
                      {r.rank === 1 ? <Check aria-hidden="true" className="size-3.5 text-[#7ccf00]" /> : null}
                      {r.score}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
