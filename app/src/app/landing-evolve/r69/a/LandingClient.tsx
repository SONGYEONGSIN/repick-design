"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Target, Gauge, ShieldCheck, Check, ArrowUpRight, ArrowDownUp, type LucideIcon } from "lucide-react";
import { CATEGORIES, FIELD_LOG, computeCategorySummary, sortProducts, type CategoryKey } from "./data";
import { ProductCard } from "./ProductCard";

const grotesk: CSSProperties = { fontFamily: "var(--font-display-grotesk)" };

/** Scroll-reveal wrapper. Resting styles are fully visible; `initial` only supplies the pre-reveal
 *  offset, and `useReducedMotion` skips that offset outright when the viewer asked for less motion.
 *  The shared `.sb-reveal` class is forced back to its resting state by the <noscript> rule below,
 *  so a viewer with JS disabled never sees opacity:0 stuck in the markup. */
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="sb-reveal"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut", delay: reduceMotion ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

export function LandingClient() {
  const [selectedKey, setSelectedKey] = useState<CategoryKey>("packs");
  const [sortMode, setSortMode] = useState<"match" | "price">("match");
  const reduceMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categoryIndex = CATEGORIES.findIndex((c) => c.key === selectedKey);
  const category = CATEGORIES[categoryIndex];

  // Lifted once here and threaded down as props — the hero trio, the value split, and the
  // closing summary all read the same object instead of recomputing it independently.
  const summary = useMemo(() => computeCategorySummary(category), [category]);
  const sortedProducts = useMemo(() => sortProducts(category.products, sortMode), [category, sortMode]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    let nextIndex = categoryIndex;
    if (e.key === "ArrowRight") nextIndex = (categoryIndex + 1) % CATEGORIES.length;
    else if (e.key === "ArrowLeft") nextIndex = (categoryIndex - 1 + CATEGORIES.length) % CATEGORIES.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = CATEGORIES.length - 1;
    else return;
    e.preventDefault();
    const next = CATEGORIES[nextIndex];
    setSelectedKey(next.key);
    tabRefs.current[nextIndex]?.focus();
  }

  const valuePanels: Array<{ icon: LucideIcon; title: string; big: string; caption: string; body: string }> = [
    {
      icon: Target,
      title: "Matched",
      big: `${summary.avgMatch}%`,
      caption: `average fit score, ${category.label}`,
      body: "Torso length, load history, and how hard the last owner ran it feed one score per listing — not a size-chart guess.",
    },
    {
      icon: Gauge,
      title: "Graded",
      big: `${summary.avgCondition}/10`,
      caption: `average condition, ${category.label}`,
      body: `Every ${category.label} listing clears a twelve-point rubric before it's priced. One frayed strap or sticky zipper moves the number.`,
    },
    {
      icon: ShieldCheck,
      title: "Verified",
      big: `${summary.verifiedListings}`,
      caption: `${category.label} listings checked this cycle`,
      body: "Each one carries its own inspection note — not a seller's badge and not a stock photo.",
    },
  ];

  return (
    <>
      <noscript>
        <style>{`.sb-reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to the gear shelf
      </a>

      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span style={grotesk} className="text-lg font-extrabold tracking-tight text-zinc-900">
            Switchback
          </span>
          <a
            href="#gear-picker"
            className="rounded-full bg-blue-700 px-4 py-2 text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            View the live shelf
          </a>
        </div>
      </header>

      <main id="main-content">
        {/* HERO — headline, category-tab device, sort toggle, and the full proof trio all live
            inside this one section/component, so the proof never ends up a fold below the fold. */}
        <section id="gear-picker" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-blue-700">
                Field-graded resale
              </p>
              <h1
                style={grotesk}
                className="mt-3 text-[clamp(2rem,1rem+5vw,3.25rem)] font-extrabold leading-[1.05] tracking-tight text-zinc-900"
              >
                Gear doesn&apos;t lose what made it good. It just changes hands.
              </h1>
              <p className="mt-4 max-w-[30rem] text-[17px] leading-[1.6] text-zinc-600">
                Switchback runs every pack, shell, jacket, and sleep system through the inspection a
                guide would run — then prices it on what&apos;s left, not what it used to retail for.
                Tap a category; the shelf below rebuilds itself.
              </p>

              <div
                role="tablist"
                aria-label="Browse by category"
                onKeyDown={handleTabKeyDown}
                className="mt-8 flex flex-wrap gap-2"
              >
                {CATEGORIES.map((c, i) => {
                  const selected = c.key === selectedKey;
                  return (
                    <button
                      key={c.key}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      role="tab"
                      id={`tab-${c.key}`}
                      aria-selected={selected}
                      aria-controls={`panel-${c.key}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setSelectedKey(c.key)}
                      className={
                        selected
                          ? "rounded-full bg-blue-700 px-4 py-2 text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                          : "rounded-full border border-zinc-200 bg-white px-4 py-2 text-[13px] font-semibold text-zinc-600 hover:border-blue-700 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                      }
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5 text-zinc-600" />
                <span className="text-[12px] font-semibold text-zinc-600">Sort:</span>
                <div
                  role="group"
                  aria-label={`Sort the ${category.label} shelf`}
                  className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={sortMode === "match"}
                    onClick={() => setSortMode("match")}
                    className={
                      sortMode === "match"
                        ? "rounded-full bg-blue-700 px-3 py-1 text-[12px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                        : "rounded-full px-3 py-1 text-[12px] font-semibold text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                    }
                  >
                    Best match
                  </button>
                  <button
                    type="button"
                    aria-pressed={sortMode === "price"}
                    onClick={() => setSortMode("price")}
                    className={
                      sortMode === "price"
                        ? "rounded-full bg-blue-700 px-3 py-1 text-[12px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                        : "rounded-full px-3 py-1 text-[12px] font-semibold text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                    }
                  >
                    Lowest price
                  </button>
                </div>
              </div>

              <p className="mt-6 text-[13px] text-zinc-600">
                Fig. {String(categoryIndex + 1).padStart(2, "0")} — live condition snapshot, {category.label} shelf
              </p>
            </div>

            <div
              role="tabpanel"
              id={`panel-${category.key}`}
              aria-labelledby={`tab-${category.key}`}
              tabIndex={0}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={category.key}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
                >
                  {sortedProducts.map((p, i) => (
                    <div key={p.id} className={i === 1 ? "sm:translate-y-6" : undefined}>
                      <ProductCard product={p} categoryKey={category.key} />
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* VALUE SPLIT — three numbers, all derived from the same summary object, all captioned
            with the active category so the panel never reads as generic. */}
        <section id="grading" className="border-t border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <h2 style={grotesk} className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                What the {category.label} shelf is actually measuring
              </h2>
              <p className="mt-3 max-w-[30rem] text-[17px] leading-[1.6] text-zinc-600">
                Every number below moves when the category does — because the shelf behind it changes too.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {valuePanels.map((panel, i) => (
                <Reveal key={panel.title} delay={i * 0.08}>
                  <div className="h-full rounded-2xl border border-zinc-200 bg-white p-6">
                    <panel.icon aria-hidden="true" className="h-5 w-5 text-blue-700" />
                    <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                      {panel.title}
                    </p>
                    <p style={grotesk} className="mt-1 text-4xl font-extrabold tabular-nums text-zinc-900">
                      {panel.big}
                    </p>
                    <p className="text-[13px] text-zinc-600">{panel.caption}</p>
                    <p className="mt-3 text-[15px] leading-[1.6] text-zinc-600">{panel.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FIELD LOG — a single-column ledger of entries, numbered, not a logo row or a card grid. */}
        <section id="field-log" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <Reveal>
              <h2 style={grotesk} className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                Notes from the last four pickups
              </h2>
            </Reveal>
            <ul className="mt-10 divide-y divide-zinc-200 border-y border-zinc-200">
              {FIELD_LOG.map((entry, i) => (
                <li key={entry.name}>
                  <Reveal delay={i * 0.06}>
                    <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:gap-6">
                      <span style={grotesk} className="text-sm font-extrabold text-zinc-600 sm:w-10 sm:shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="max-w-[33rem]">
                        <p className="text-[17px] leading-[1.6] text-zinc-900">&ldquo;{entry.quote}&rdquo;</p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-zinc-600">
                          <span className="font-semibold text-zinc-900">{entry.name}</span>
                          <span>{entry.location}</span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                            <Check aria-hidden="true" className="h-3 w-3 text-blue-700" />
                            Verified buyer
                          </span>
                          <span>Bought: {entry.bought}</span>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CLOSING CTA — the manifest panel reads the same `summary` object as the hero and the
            value split, so the live state survives all the way to the bottom of the page. */}
        <section id="shortlist" className="border-t border-zinc-200 bg-zinc-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
              <Reveal>
                <h2 style={grotesk} className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                  Your {category.label} shortlist, right now
                </h2>
                <p className="mt-3 max-w-[30rem] text-[17px] leading-[1.6] text-zinc-600">
                  Nothing below is a placeholder — switch categories above and this card rebuilds with it.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="#gear-picker"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-5 py-2.5 text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                  >
                    Open the {category.label} shelf
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="#grading"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-[13px] font-semibold text-zinc-600 hover:border-blue-700 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                  >
                    See the grading rubric
                  </a>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                      Verified listings
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                      {summary.verifiedListings}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                      Average AI match
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                      {summary.avgMatch}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                      Average price cut
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                      {summary.avgDiscount}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                      Rough savings, this set
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                      ${summary.totalSavings.toLocaleString("en-US")}
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 text-[13px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p style={grotesk} className="text-sm font-extrabold text-zinc-900">
            Switchback
          </p>
          <p>Built for people who already know what broken-in means.</p>
          <p>A design concept — no real inventory changes hands here.</p>
        </div>
      </footer>
    </>
  );
}
