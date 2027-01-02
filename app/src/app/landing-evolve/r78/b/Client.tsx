"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Armchair,
  BadgeCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  Quote,
  Shirt,
  ShieldCheck,
  Sparkles,
  Watch,
} from "lucide-react";

/* ----------------------------------------------------------------------- *
 * Hydration-safe mount gate. useReducedMotion() alone does not stop
 * initial={opacity:0} from shipping as literal inline opacity in the
 * server-rendered HTML, so reveals gate on this instead. Never applied to
 * the Hero itself — the Hero always renders fully visible on first paint.
 * ----------------------------------------------------------------------- */
function subscribeNoop() {
  return () => {};
}
function mountedSnapshot() {
  return true;
}
function serverSnapshot() {
  return false;
}
function useMounted(): boolean {
  return useSyncExternalStore(subscribeNoop, mountedSnapshot, serverSnapshot);
}

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
function reducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function reducedMotionServerSnapshot(): boolean {
  return false;
}
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, reducedMotionServerSnapshot);
}

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const mounted = useMounted();
  const reduceMotion = usePrefersReducedMotion();

  if (!mounted || reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

/* ----------------------------------------------------------------------- *
 * Shared style fragments — kept to exactly three rendered weights (400,
 * 600, 800) and the brief's three-tier tracking scale.
 * ----------------------------------------------------------------------- */
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C66]";
const eyebrow = "text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-600";
const caption = "text-[12px] font-semibold tracking-[0.16em] uppercase text-zinc-600";
// Same caption type, pre-set to the darker emerald used on the mint tint background —
// never composed with `caption` itself, since two conflicting `text-*` utility classes
// race on CSS source order rather than JSX string order.
const captionOnTint = "text-[12px] font-semibold tracking-[0.16em] uppercase text-[#0B5C4E]";
const statNum = "tabular-nums tracking-[0.12em] font-extrabold";

function formatUsd(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US")}`;
}

/* ----------------------------------------------------------------------- *
 * Pricing trail data — deterministic, static arithmetic only.
 * ----------------------------------------------------------------------- */
type Stage = { key: string; label: string; delta: number; note: string };

const STAGES: Stage[] = [
  {
    key: "listed",
    label: "Listed",
    delta: 140,
    note: "The seller's raw asking price, exactly as submitted — nothing reviewed yet.",
  },
  {
    key: "inspected",
    label: "Inspected",
    delta: 35,
    note: "A 72-point AI photo-and-video pass found the midsole and lace hardware in better shape than the listing described.",
  },
  {
    key: "graded",
    label: "Graded",
    delta: 18,
    note: "A second, human inspector locks the condition grade at A– and applies a rarity premium for the 2003 retro colorway.",
  },
  {
    key: "priced",
    label: "Priced",
    delta: 22,
    note: "Benchmarked against 104 comparable sales from the last 90 days; a demand premium is added.",
  },
  {
    key: "verified",
    label: "Verified",
    delta: -15,
    note: "A final authentication pass flags a hairline sole scuff the first inspection missed — the price is corrected down before listing.",
  },
];

const RUNNING_TOTALS: number[] = STAGES.reduce<number[]>((acc, stage) => {
  const prev = acc.length ? acc[acc.length - 1] : 0;
  acc.push(prev + stage.delta);
  return acc;
}, []);

const SCALE_MAX = 250;
const CHART_WIDTH = 680;
const CHART_HEIGHT = 230;
const CHART_TOP = 18;
const CHART_BOTTOM = 196;
const CHART_PLOT_HEIGHT = CHART_BOTTOM - CHART_TOP;

function scaleY(value: number): number {
  return CHART_BOTTOM - (value / SCALE_MAX) * CHART_PLOT_HEIGHT;
}

/* ----------------------------------------------------------------------- *
 * Listings data — deterministic, static.
 * ----------------------------------------------------------------------- */
const LISTINGS = [
  {
    icon: Shirt,
    name: "Patagonia Retro-X Fleece — Men's M",
    matchTag: "Matches: minimalist wardrobe",
    match: 92,
    grade: "B+",
    before: 98,
    after: 61,
  },
  {
    icon: Camera,
    name: "Leica Q2 Body — Black",
    matchTag: "Matches: low-light photography",
    match: 89,
    grade: "A−",
    before: 3250,
    after: 2180,
  },
  {
    icon: Armchair,
    name: "Herman Miller Aeron — Size B",
    matchTag: "Matches: home office setup",
    match: 96,
    grade: "A",
    before: 720,
    after: 455,
  },
  {
    icon: Watch,
    name: "Omega Seamaster 300 — Automatic",
    matchTag: "Matches: dive watch collectors",
    match: 87,
    grade: "A−",
    before: 3400,
    after: 2350,
  },
];

const QUOTES = [
  {
    quote:
      "The grade said A– and then listed the exact scuff. I didn't have to take anyone's word for it.",
    name: "Mira T.",
    role: "Verified buyer, 6 orders",
  },
  {
    quote:
      "I watched the price drop by $15 after their second inspection caught something the first one missed. That's the first marketplace that's corrected itself in my favor, not just the seller's.",
    name: "Daniel O.",
    role: "Verified buyer, 11 orders",
  },
  {
    quote:
      "Four inspections, two humans, one AI model, all landing on the same grade. That's what got me to buy sight-unseen.",
    name: "Priya K.",
    role: "Verified buyer, 3 orders",
  },
];

const NAV_LINKS = [
  { href: "#listings", label: "Listings" },
  { href: "#trail", label: "The Trail" },
  { href: "#reviews", label: "Reviews" },
];

/* ----------------------------------------------------------------------- *
 * Small shared pieces
 * ----------------------------------------------------------------------- */
function Folio({ index, total }: { index: number; total: number }) {
  return (
    <span className={caption}>
      {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
    </span>
  );
}

function Shell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-10 ${className}`}>
      {children}
    </div>
  );
}

export function Client() {
  const [stageIndex, setStageIndex] = useState<number>(STAGES.length - 1);

  const currentStage = STAGES[stageIndex];
  const currentTotal = RUNNING_TOTALS[stageIndex];
  const baseline = RUNNING_TOTALS[0];

  const bars = useMemo(
    () =>
      STAGES.map((stage, i) => {
        const start = i === 0 ? 0 : RUNNING_TOTALS[i - 1];
        const end = RUNNING_TOTALS[i];
        const revealed = i <= stageIndex;
        const top = scaleY(Math.max(start, end));
        const bottom = scaleY(Math.min(start, end));
        return {
          stage,
          index: i,
          y: top,
          height: Math.max(bottom - top, 2),
          revealed,
          isBaseline: i === 0,
          isNegative: stage.delta < 0,
        };
      }),
    [stageIndex],
  );

  const slotWidth = CHART_WIDTH / STAGES.length;
  const barWidth = slotWidth * 0.46;

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#121214] [word-break:normal]">
      <a
        href="#main"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#121214] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white ${focusRing}`}
      >
        Skip to main content
      </a>

      {/* ---------------------------------------------------------- Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-[#FAFAF8]/90 backdrop-blur">
        <Shell className="flex h-[72px] items-center justify-between">
          <a
            href="#main"
            className={`rounded-sm text-[17px] font-extrabold tracking-[-0.02em] text-[#121214] ${focusRing}`}
          >
            repick
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-sm px-3 py-2 text-[14px] font-semibold text-zinc-700 hover:text-[#121214] ${focusRing}`}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a
            href="#listings"
            className={`inline-flex items-center gap-1.5 rounded-md bg-[#0E7C66] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0B6A58] ${focusRing}`}
          >
            Get started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </Shell>
      </header>

      <main id="main">
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" className="border-b border-zinc-200 py-14 sm:py-20">
          <Shell>
            <div className="mb-5 flex items-center justify-between">
              <span className={eyebrow}>AI-curated secondhand</span>
              <Folio index={1} total={5} />
            </div>

            <div className="grid grid-cols-12 gap-x-6 gap-y-10">
              {/* Headline block — asymmetric left column */}
              <div className="col-span-12 lg:col-span-7">
                <h1 className="max-w-[640px] text-[clamp(2.5rem,1.6rem+4.2vw,4.5rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-[#121214]">
                  See how your price gets built, stage by stage.
                </h1>
                <p className="mt-6 max-w-[460px] text-[18px] font-normal leading-[1.6] text-zinc-700">
                  Every repick listing runs through five checkpoints — inspection, grading,
                  pricing, and verification — and we show the dollar amount at each one,
                  including the corrections that go down.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#listings"
                    className={`inline-flex items-center gap-2 rounded-md bg-[#0E7C66] px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-[#0B6A58] ${focusRing}`}
                  >
                    Browse verified listings
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#trail"
                    className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-3.5 text-[15px] font-semibold text-zinc-700 hover:text-[#121214] ${focusRing}`}
                  >
                    See a price get built
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Proof cards — children of Hero itself, same section/grid */}
              <div className="col-span-12 lg:col-span-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-1 rounded-lg border border-zinc-200 bg-white p-4">
                    <p className={caption}>AI match</p>
                    <p className={`mt-2 text-[32px] leading-none text-[#121214] ${statNum}`}>94%</p>
                    <p className="mt-2 text-[13px] leading-[1.5] text-zinc-600">
                      Minimalist wardrobes, size 9–11
                    </p>
                  </div>
                  <div className="col-span-1 rounded-lg border border-zinc-200 bg-white p-4">
                    <p className={caption}>Condition grade</p>
                    <p className={`mt-2 text-[32px] leading-none text-[#121214] ${statNum}`}>A−</p>
                    <p className="mt-2 text-[13px] leading-[1.5] text-zinc-600">
                      Light wear, confirmed by two inspectors
                    </p>
                  </div>
                  <div className="col-span-2 rounded-lg border border-zinc-200 bg-white p-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-[#0E7C66]" aria-hidden="true" />
                      <p className="text-[14px] font-semibold text-[#121214]">Verified seller</p>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-zinc-600">
                      4 years on repick, 212 completed sales, zero disputed grades.
                    </p>
                  </div>
                  <div className="col-span-2 rounded-lg border border-zinc-200 bg-[#E3F3EE] p-4">
                    <p className={captionOnTint}>Before → after</p>
                    <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-[15px] font-semibold text-zinc-600 line-through decoration-zinc-400 tabular-nums">
                        $140
                      </span>
                      <span className={`text-[26px] leading-none text-[#0B5C4E] ${statNum}`}>
                        $89
                      </span>
                      <span className="text-[13px] font-semibold text-[#0B5C4E] tabular-nums">
                        36% below retail
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Shell>
        </section>

        {/* ------------------------------------------------------- Listings */}
        <section id="listings" className="border-b border-zinc-200 py-16 sm:py-20">
          <Shell>
            <Reveal>
              <div className="mb-10 flex items-end justify-between gap-6">
                <div>
                  <p className={eyebrow}>Every listing, fully tagged</p>
                  <h2 className="mt-3 max-w-[480px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-[#121214]">
                    Match, grade, verification, discount — never behind a hover.
                  </h2>
                </div>
                <Folio index={2} total={5} />
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {LISTINGS.map((item, i) => {
                const Icon = item.icon;
                const discountPct = Math.round(((item.before - item.after) / item.before) * 100);
                return (
                  <Reveal key={item.name} delay={i * 0.06}>
                    <article className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className={caption}>Fig. {String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <div
                        className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#EEF1EF]"
                        aria-hidden="true"
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Icon className="h-12 w-12 text-zinc-400" strokeWidth={1.4} />
                        </div>
                      </div>
                      <h3 className="mt-3 text-[15px] font-extrabold leading-[1.25] tracking-[-0.02em] text-[#121214]">
                        {item.name}
                      </h3>
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#E3F3EE] px-2.5 py-1 text-[11px] font-semibold text-[#0B5C4E]">
                          {item.matchTag}
                        </span>
                        <span className="rounded-full border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
                          Grade {item.grade}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#0E7C66]" aria-hidden="true" />
                        <span className="text-[12px] font-semibold text-zinc-600">
                          Verified seller
                        </span>
                      </div>
                      <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-4">
                        <span className="text-[13px] font-semibold text-zinc-500 line-through decoration-zinc-400 tabular-nums">
                          ${item.before.toLocaleString("en-US")}
                        </span>
                        <span className={`text-[20px] leading-none text-[#121214] ${statNum}`}>
                          ${item.after.toLocaleString("en-US")}
                        </span>
                        <span className="text-[11px] font-semibold text-[#0E7C66] tabular-nums">
                          {discountPct}% off
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] font-semibold tabular-nums text-zinc-500">
                        {item.match}% match
                      </p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </Shell>
        </section>

        {/* ----------------------------------------------------------- Trail */}
        <section id="trail" className="border-b border-zinc-200 py-16 sm:py-20">
          <Shell>
            <Reveal>
              <div className="mb-10 flex items-end justify-between gap-6">
                <div>
                  <p className={eyebrow}>Drag to rebuild the price</p>
                  <h2 className="mt-3 max-w-[560px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-[#121214]">
                    One scrub track. One running total.
                  </h2>
                  <p className="mt-4 max-w-[500px] text-[16px] font-normal leading-[1.6] text-zinc-700">
                    This is the Air Max 97 from the listings above, before it was priced. Scrub
                    between stages and the waterfall rebuilds live — the running total above it
                    updates with every move, including the one stage that corrects the price
                    down.
                  </p>
                </div>
                <Folio index={3} total={5} />
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none"
                >
                  <svg
                    viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                    className="h-auto w-full"
                    focusable="false"
                  >
                    <line
                      x1={0}
                      y1={CHART_BOTTOM}
                      x2={CHART_WIDTH}
                      y2={CHART_BOTTOM}
                      stroke="#D4D4D8"
                      strokeWidth={1}
                    />
                    <line
                      x1={0}
                      y1={scaleY(currentTotal)}
                      x2={CHART_WIDTH}
                      y2={scaleY(currentTotal)}
                      stroke="#0E7C66"
                      strokeWidth={1.5}
                      strokeDasharray="4 5"
                    />
                    {bars.map((bar) => {
                      const x = bar.index * slotWidth + (slotWidth - barWidth) / 2;
                      let fill = "transparent";
                      let stroke = "#D4D4D8";
                      let strokeDasharray: string | undefined = "4 4";
                      let opacity = 1;

                      if (bar.revealed) {
                        strokeDasharray = undefined;
                        if (bar.isBaseline) {
                          fill = "#D4D4D8";
                          stroke = "#A1A1AA";
                        } else if (bar.isNegative) {
                          fill = "#CFE9E2";
                          stroke = "#0E7C66";
                        } else {
                          fill = "#0E7C66";
                          stroke = "#0E7C66";
                        }
                      } else {
                        opacity = 0.5;
                      }

                      return (
                        <rect
                          key={bar.stage.key}
                          x={x}
                          y={bar.y}
                          width={barWidth}
                          height={bar.height}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={1.5}
                          strokeDasharray={strokeDasharray}
                          opacity={opacity}
                          rx={3}
                        />
                      );
                    })}
                  </svg>
                </div>

                <div className="mt-2 grid grid-cols-5 gap-1 text-center">
                  {STAGES.map((stage, i) => (
                    <div key={stage.key}>
                      <p
                        className={`text-[11px] font-semibold tracking-[0.12em] ${
                          i === stageIndex ? "text-[#121214]" : "text-zinc-600"
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                          i <= stageIndex ? "text-[#0E7C66]" : "text-zinc-600"
                        }`}
                      >
                        {stage.delta >= 0 ? "+" : ""}
                        {formatUsd(stage.delta)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setStageIndex((v) => Math.max(0, v - 1))}
                    disabled={stageIndex === 0}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-300 px-3 py-2.5 text-[13px] font-semibold text-zinc-700 disabled:opacity-40 ${focusRing}`}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Back a stage
                  </button>

                  <div className="flex-1">
                    <label
                      htmlFor="trail-range"
                      className="mb-1.5 block text-[13px] font-semibold text-zinc-700"
                    >
                      Scrub between stages
                    </label>
                    <input
                      id="trail-range"
                      type="range"
                      min={0}
                      max={STAGES.length - 1}
                      step={1}
                      value={stageIndex}
                      onChange={(e) => setStageIndex(Number(e.target.value))}
                      aria-valuetext={`${currentStage.label}, running total ${formatUsd(currentTotal)}`}
                      className={`trail-range h-7 w-full cursor-pointer ${focusRing}`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setStageIndex((v) => Math.min(STAGES.length - 1, v + 1))}
                    disabled={stageIndex === STAGES.length - 1}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-300 px-3 py-2.5 text-[13px] font-semibold text-zinc-700 disabled:opacity-40 ${focusRing}`}
                  >
                    Forward a stage
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-4 border-t border-zinc-200 pt-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-[460px]">
                    <p className={caption}>{currentStage.label} — live note</p>
                    <p className="mt-2 text-[14px] leading-[1.6] text-zinc-700">
                      {currentStage.note}
                    </p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p className={caption}>Running total</p>
                    <p className={`mt-1 text-[36px] leading-none text-[#121214] ${statNum}`}>
                      {formatUsd(currentTotal)}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-zinc-500 tabular-nums">
                      from a {formatUsd(baseline)} raw listing
                    </p>
                  </div>
                </div>

                <div aria-live="polite" className="sr-only">
                  {`${currentStage.label} selected. Running total ${formatUsd(currentTotal)}, built from a ${formatUsd(baseline)} raw listing.`}
                </div>

                <ul className="sr-only">
                  {STAGES.map((stage, i) => (
                    <li key={stage.key}>
                      {stage.label}: {stage.delta >= 0 ? "+" : ""}
                      {formatUsd(stage.delta)}, running total {formatUsd(RUNNING_TOTALS[i])}.{" "}
                      {stage.note}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <style>{`
              .trail-range {
                appearance: none;
                -webkit-appearance: none;
                background: transparent;
              }
              .trail-range::-webkit-slider-runnable-track {
                height: 6px;
                border-radius: 999px;
                background: linear-gradient(
                  to right,
                  #0e7c66 0%,
                  #0e7c66 ${(stageIndex / (STAGES.length - 1)) * 100}%,
                  #e4e4e7 ${(stageIndex / (STAGES.length - 1)) * 100}%,
                  #e4e4e7 100%
                );
              }
              .trail-range::-moz-range-track {
                height: 6px;
                border-radius: 999px;
                background: #e4e4e7;
              }
              .trail-range::-moz-range-progress {
                height: 6px;
                border-radius: 999px;
                background: #0e7c66;
              }
              .trail-range::-webkit-slider-thumb {
                -webkit-appearance: none;
                margin-top: -9px;
                height: 24px;
                width: 24px;
                border-radius: 999px;
                background: #ffffff;
                border: 3px solid #0e7c66;
              }
              .trail-range::-moz-range-thumb {
                height: 24px;
                width: 24px;
                border-radius: 999px;
                background: #ffffff;
                border: 3px solid #0e7c66;
              }
            `}</style>
          </Shell>
        </section>

        {/* --------------------------------------------------------- Reviews */}
        <section id="reviews" className="border-b border-zinc-200 py-16 sm:py-20">
          <Shell>
            <Reveal>
              <div className="mb-10 flex items-end justify-between gap-6">
                <div>
                  <p className={eyebrow}>What verified buyers say</p>
                  <h2 className="mt-3 max-w-[480px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-[#121214]">
                    Nobody has to take repick&apos;s word for it either.
                  </h2>
                </div>
                <Folio index={4} total={5} />
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {QUOTES.map((q, i) => (
                <Reveal key={q.name} delay={i * 0.06}>
                  <figure className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-5">
                    <Quote
                      className="h-6 w-6 text-[#0E7C66]"
                      aria-hidden="true"
                      strokeWidth={1.5}
                    />
                    <blockquote className="mt-3 flex-1 text-[15px] leading-[1.6] text-zinc-700">
                      {q.quote}
                    </blockquote>
                    <figcaption className="mt-4 border-t border-zinc-200 pt-3 text-[13px]">
                      <span className="font-semibold text-[#121214]">{q.name}</span>
                      <span className="text-zinc-500"> — {q.role}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-6 grid grid-cols-1 gap-5 rounded-lg border border-zinc-200 bg-white p-6 sm:grid-cols-3">
                <div>
                  <p className={`text-[28px] leading-none text-[#121214] ${statNum}`}>12,400</p>
                  <p className="mt-1.5 text-[13px] font-semibold text-zinc-600">
                    items inspected this month
                  </p>
                </div>
                <div>
                  <p className={`text-[28px] leading-none text-[#121214] ${statNum}`}>4.8 / 5</p>
                  <p className="mt-1.5 text-[13px] font-semibold text-zinc-600">
                    average verified-buyer rating
                  </p>
                </div>
                <div>
                  <p className={`text-[28px] leading-none text-[#121214] ${statNum}`}>31%</p>
                  <p className="mt-1.5 text-[13px] font-semibold text-zinc-600">
                    average saving against retail
                  </p>
                </div>
              </div>
            </Reveal>
          </Shell>
        </section>

        {/* ------------------------------------------------------- Closing CTA */}
        <section id="start" className="py-16 sm:py-24">
          <Shell>
            <Reveal>
              <div className="mb-6 flex items-center justify-between">
                <p className={eyebrow}>Start your own trail</p>
                <Folio index={5} total={5} />
              </div>
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-8">
                  <h2 className="max-w-[480px] text-[clamp(1.9rem,1.5rem+2vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-[#121214]">
                    Right now, your trail says {formatUsd(currentTotal)}.
                  </h2>
                  <p className="mt-5 max-w-[500px] text-[16px] font-normal leading-[1.6] text-zinc-700">
                    You&apos;ve scrubbed to <span className="font-semibold text-[#121214]">{currentStage.label}</span> on
                    the Air Max 97 above — a buyer price of{" "}
                    <span className="font-extrabold tabular-nums text-[#0E7C66]">
                      {formatUsd(currentTotal)}
                    </span>
                    , built from a {formatUsd(baseline)} raw listing. Every item on repick carries
                    the same trail.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="#listings"
                      className={`inline-flex items-center gap-2 rounded-md bg-[#0E7C66] px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-[#0B6A58] ${focusRing}`}
                    >
                      Browse verified listings
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a
                      href="#trail"
                      className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-3.5 text-[15px] font-semibold text-zinc-700 hover:text-[#121214] ${focusRing}`}
                    >
                      Scrub it again
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-4">
                  <div className="rounded-lg border border-zinc-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#0E7C66]" aria-hidden="true" />
                      <p className="text-[13px] font-semibold text-[#121214]">
                        Every listing, before you buy
                      </p>
                    </div>
                    <ul className="mt-3 space-y-2 text-[13px] leading-[1.6] text-zinc-600">
                      <li className="flex items-start gap-2">
                        <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E7C66]" aria-hidden="true" />
                        AI match reasoning, shown, not hidden
                      </li>
                      <li className="flex items-start gap-2">
                        <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E7C66]" aria-hidden="true" />
                        Condition grade, confirmed by two reviewers
                      </li>
                      <li className="flex items-start gap-2">
                        <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E7C66]" aria-hidden="true" />
                        Full price trail, stage by stage
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          </Shell>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8">
        <Shell className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-[13px] font-normal leading-[1.6] text-zinc-600">
            repick — secondhand, verified, priced in the open.
          </p>
          <p className="text-[13px] font-normal leading-[1.6] text-zinc-600">
            © repick. Every figure on this page is illustrative.
          </p>
        </Shell>
      </footer>
    </div>
  );
}
