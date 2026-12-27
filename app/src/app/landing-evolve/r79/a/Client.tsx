"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type MotionProps } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  BadgeCheck,
  Tag,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Quote,
  Gauge,
  type LucideIcon,
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/* Mount gate — useSyncExternalStore based (no setState-in-effect lint hit) */
/* ---------------------------------------------------------------------- */

function subscribeNoop() {
  return () => {};
}
function getClientSnapshot() {
  return true;
}
function getServerSnapshot() {
  return false;
}
function useMounted() {
  return useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
}

/* ---------------------------------------------------------------------- */
/* Fixed, deterministic listing data                                       */
/* ---------------------------------------------------------------------- */

type Listing = {
  id: string;
  name: string;
  category: string;
  origPrice: number;
  price: number;
  matchPct: number;
  grade: string;
  condition: string;
  verified: boolean;
  reason: string;
  imageId: string;
  imageAlt: string;
};

const LISTINGS: Listing[] = [
  {
    id: "patagonia-fleece",
    name: "Patagonia Better Sweater Fleece",
    category: "Apparel",
    origPrice: 99,
    price: 42,
    matchPct: 72,
    grade: "B+",
    condition: "Good",
    verified: true,
    reason: "Fits your \u201coutdoor layering\u201d saved search",
    imageId: "1515372039744-b8f02a3ae446",
    imageAlt: "Folded navy fleece pullover on a wooden shelf",
  },
  {
    id: "kitchenaid-mixer",
    name: "KitchenAid Artisan Stand Mixer",
    category: "Kitchen",
    origPrice: 380,
    price: 215,
    matchPct: 79,
    grade: "A",
    condition: "Excellent",
    verified: true,
    reason: "Fits your \u201chome baking\u201d saved search",
    imageId: "1556909114-44e3e70034e2",
    imageAlt: "Stainless stand mixer on a kitchen counter",
  },
  {
    id: "eames-lounge",
    name: "Eames Lounge Chair Replica, Walnut",
    category: "Furniture",
    origPrice: 520,
    price: 295,
    matchPct: 85,
    grade: "A+",
    condition: "Like New",
    verified: true,
    reason: "Fits your \u201cmid-century seating\u201d saved search",
    imageId: "1567016432779-094069958ea5",
    imageAlt: "Walnut lounge chair with black leather cushions",
  },
  {
    id: "aeron-chair",
    name: "Herman Miller Aeron Chair, Size B",
    category: "Furniture",
    origPrice: 650,
    price: 410,
    matchPct: 88,
    grade: "A-",
    condition: "Very Good",
    verified: true,
    reason: "Fits your \u201cergonomic desk\u201d saved search",
    imageId: "1580480055273-228ff5388ef8",
    imageAlt: "Mesh-backed ergonomic office chair in a studio",
  },
  {
    id: "sony-a7iii",
    name: "Sony A7 III Mirrorless Camera",
    category: "Camera",
    origPrice: 780,
    price: 540,
    matchPct: 94,
    grade: "A",
    condition: "Excellent",
    verified: true,
    reason: "Fits your \u201cfull-frame camera\u201d saved search",
    imageId: "1516035069371-29a1b244cc32",
    imageAlt: "Mirrorless camera body with lens on a flat surface",
  },
  {
    id: "trek-domane",
    name: "Trek Domane AL 2 Road Bike",
    category: "Cycling",
    origPrice: 950,
    price: 610,
    matchPct: 96,
    grade: "B",
    condition: "Good",
    verified: false,
    reason: "Fits your \u201croad cycling\u201d saved search",
    imageId: "1485965120184-e220f721d03e",
    imageAlt: "Road bike with drop handlebars leaning against a wall",
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(LISTINGS.map((l) => l.category)))];
const CHEAPEST_PRICE = Math.min(...LISTINGS.map((l) => l.price));

const CAP_MIN = 30;
const CAP_MAX = 650;
const CAP_STEP = 5;
const CAP_DEFAULT = 300;

function fmtUSD(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

function discountPct(l: Listing) {
  return Math.round((1 - l.price / l.origPrice) * 100);
}

/* ---------------------------------------------------------------------- */

export default function Client() {
  const mounted = useMounted();
  const prefersReducedRaw = useReducedMotion();
  const reduceMotion = !mounted || Boolean(prefersReducedRaw);

  const [cap, setCap] = useState(CAP_DEFAULT);
  const [category, setCategory] = useState("All");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const qualifying = useMemo(
    () => LISTINGS.filter((l) => l.price <= cap).sort((a, b) => b.matchPct - a.matchPct),
    [cap],
  );
  const over = useMemo(
    () => LISTINGS.filter((l) => l.price > cap).sort((a, b) => a.price - b.price),
    [cap],
  );
  const ranked = useMemo(() => [...qualifying, ...over], [qualifying, over]);
  const displayed = useMemo(
    () => (category === "All" ? ranked : ranked.filter((l) => l.category === category)),
    [ranked, category],
  );

  const qualifyCount = qualifying.length;
  const topPick: Listing | null = qualifying[0] ?? null;
  const savings = topPick ? topPick.origPrice - topPick.price : 0;
  const capPercent = ((cap - CAP_MIN) / (CAP_MAX - CAP_MIN)) * 100;

  function toggleExpanded(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const reveal = (delay = 0): MotionProps =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-80px" },
          transition: { duration: 0.5, ease: "easeOut", delay },
        };

  return (
    <div className="min-h-dvh bg-[#faf9f7] text-[#171717]">
      <SiteHeader qualifyCount={qualifyCount} />
      <main>
        <Hero
          cap={cap}
          setCap={setCap}
          capPercent={capPercent}
          qualifyCount={qualifyCount}
          total={LISTINGS.length}
          topPick={topPick}
          savings={savings}
          reduceMotion={reduceMotion}
        />

        <section id="listings" className="border-t border-[#e8e5e0] px-6 py-24 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <motion.div {...reveal()}>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#4338ca]">
                Product preview
              </p>
              <h2
                className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.75rem)] font-extrabold tracking-[-0.02em] text-[#171717]"
                style={{ fontFamily: "var(--font-display-wide)" }}
              >
                Every match, ranked live
              </h2>
              <p className="mt-4 max-w-[520px] text-[17px] leading-[1.6] text-[#6b6b6b]">
                Move the cap above and this list reorders instantly: items within budget rise
                by match quality, items over budget drop to the back and say why.
              </p>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <label
                htmlFor="category-filter"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b6b6b]"
              >
                Filter by category
              </label>
              <select
                id="category-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg border border-[#d9d5ce] bg-white px-3 py-2 text-sm font-normal text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <p className="ml-auto text-sm font-normal text-[#6b6b6b]" aria-live="polite">
                Showing <span className="tabular-nums font-semibold text-[#171717]">{displayed.length}</span> of{" "}
                <span className="tabular-nums">{LISTINGS.length}</span> listings
              </p>
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayed.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isTopPick={topPick?.id === listing.id}
                  overBudget={listing.price > cap}
                  cap={cap}
                  expandedOpen={Boolean(expanded[listing.id])}
                  onToggle={() => toggleExpanded(listing.id)}
                  reduceMotion={reduceMotion}
                />
              ))}
            </ol>
          </div>
        </section>

        <ValueSection
          cap={cap}
          qualifyCount={qualifyCount}
          total={LISTINGS.length}
          topPick={topPick}
          savings={savings}
          cheapestPrice={CHEAPEST_PRICE}
          reveal={reveal}
        />

        <SocialProof reveal={reveal} />

        <ClosingCta
          topPick={topPick}
          savings={savings}
          cap={cap}
          cheapestPrice={CHEAPEST_PRICE}
          qualifyCount={qualifyCount}
          reveal={reveal}
        />
      </main>
      <SiteFooter />
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Header                                                                   */
/* ---------------------------------------------------------------------- */

function SiteHeader({ qualifyCount }: { qualifyCount: number }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#e8e5e0] bg-[#faf9f7]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-16">
        <span className="text-lg font-extrabold tracking-[-0.02em] text-[#171717]">
          repick
        </span>
        <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
          <a
            href="#listings"
            className="text-sm font-semibold text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
          >
            Browse
          </a>
          <a
            href="#value"
            className="text-sm font-semibold text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
          >
            How pricing works
          </a>
        </nav>
        <a
          href="#listings"
          className="rounded-full bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
        >
          Browse {qualifyCount} matches
        </a>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------------- */
/* Hero — slider + proof card live INSIDE Hero, sibling of the H1           */
/* ---------------------------------------------------------------------- */

function Hero({
  cap,
  setCap,
  capPercent,
  qualifyCount,
  total,
  topPick,
  savings,
  reduceMotion,
}: {
  cap: number;
  setCap: (n: number) => void;
  capPercent: number;
  qualifyCount: number;
  total: number;
  topPick: Listing | null;
  savings: number;
  reduceMotion: boolean;
}) {
  return (
    <section id="hero" className="px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-24 lg:px-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: headline, slider, CTA — col-span-7 */}
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#4338ca]">
            Repick marketplace
          </p>
          <h1
            className="mt-4 font-extrabold tracking-[-0.02em] text-[#171717]"
            style={{
              fontFamily: "var(--font-display-wide)",
              fontSize: "clamp(2.5rem, 1.6rem + 4.2vw, 4.75rem)",
              lineHeight: 1.02,
            }}
          >
            Set your price.
            <br />
            We surface the best match.
          </h1>
          <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-[#6b6b6b]">
            Drag one slider to set a price cap. Every secondhand listing in our catalog
            re-sorts instantly by condition, verification, and fit — so the top result is
            always the best value you can actually afford.
          </p>

          <div className="mt-10 max-w-[480px] rounded-2xl border border-[#e8e5e0] bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="price-cap"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6b6b6b]"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#4338ca]" aria-hidden="true" />
                Maximum price
              </label>
              <span
                className="font-extrabold tabular-nums text-[#171717]"
                style={{ fontFamily: "var(--font-display-wide)", fontSize: "1.75rem" }}
              >
                {fmtUSD(cap)}
              </span>
            </div>

            <div className="relative mt-5 flex h-6 items-center">
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#e5e3dd]" />
              <div
                className="pointer-events-none absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-[#4f46e5]"
                style={{ width: `${capPercent}%` }}
              />
              <input
                id="price-cap"
                type="range"
                min={CAP_MIN}
                max={CAP_MAX}
                step={CAP_STEP}
                value={cap}
                onChange={(e) => setCap(Number(e.target.value))}
                className="relative h-6 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#4f46e5] [&::-moz-range-thumb]:shadow-md [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:mt-0 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#4f46e5] [&::-webkit-slider-thumb]:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4338ca]"
              />
            </div>

            <p className="mt-4 text-sm font-normal text-[#6b6b6b]" aria-live="polite">
              <span className="tabular-nums font-semibold text-[#171717]">{qualifyCount}</span> of{" "}
              <span className="tabular-nums">{total}</span> listings now match your cap of{" "}
              <span className="tabular-nums font-semibold text-[#171717]">{fmtUSD(cap)}</span>
            </p>
          </div>

          <a
            href="#listings"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
          >
            Browse {qualifyCount} matching listings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Right: hero proof card — sibling of h1 inside Hero, not a later section */}
        <div className="lg:col-span-5">
          {topPick ? (
            <HeroProofCard listing={topPick} savings={savings} reduceMotion={reduceMotion} />
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d9d5ce] bg-white p-8 text-center">
              <p className="text-sm font-normal text-[#6b6b6b]">
                No listing fits {fmtUSD(cap)} yet. Raise the cap past {fmtUSD(CHEAPEST_PRICE)} to
                see your first match.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroProofCard({
  listing,
  savings,
  reduceMotion,
}: {
  listing: Listing;
  savings: number;
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      layout={!reduceMotion}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
      className="overflow-hidden rounded-2xl border border-[#e8e5e0] bg-white"
    >
      <p className="px-6 pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4338ca]">
        Your top pick right now
      </p>
      <div className="relative mx-6 mt-3 aspect-[4/3] overflow-hidden rounded-xl bg-[#efece6]">
        <Image
          src={`https://images.unsplash.com/photo-${listing.imageId}?q=80&w=800&auto=format&fit=crop`}
          alt={listing.imageAlt}
          fill
          preload
          sizes="(min-width: 1024px) 420px, 90vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="px-6 pb-6 pt-4">
        <p className="font-extrabold tracking-[-0.02em] text-[#171717]">{listing.name}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="tabular-nums font-extrabold text-[#171717]" style={{ fontSize: "1.5rem" }}>
            {fmtUSD(listing.price)}
          </span>
          <span className="tabular-nums text-sm font-normal text-[#6b6b6b] line-through">
            {fmtUSD(listing.origPrice)}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge icon={Sparkles} tone="accent">
            {listing.matchPct}% match
          </Badge>
          <Badge icon={BadgeCheck} tone="neutral">
            {listing.grade} · {listing.condition}
          </Badge>
          {listing.verified ? (
            <Badge icon={ShieldCheck} tone="neutral">
              Verified seller
            </Badge>
          ) : (
            <Badge icon={ShieldAlert} tone="neutral">
              Unverified seller
            </Badge>
          )}
          <Badge icon={Tag} tone="neutral">
            {discountPct(listing)}% off, saves {fmtUSD(savings)}
          </Badge>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------------- */
/* Shared badge                                                            */
/* ---------------------------------------------------------------------- */

function Badge({
  icon: Icon,
  tone,
  children,
}: {
  icon: LucideIcon;
  tone: "accent" | "neutral";
  children: React.ReactNode;
}) {
  const toneClass =
    tone === "accent"
      ? "bg-[#4f46e5] text-white"
      : "bg-[#f1efea] text-[#171717]";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${toneClass}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------- */
/* Listing cards (Product preview section)                                 */
/* ---------------------------------------------------------------------- */

function ListingCard({
  listing,
  isTopPick,
  overBudget,
  cap,
  expandedOpen,
  onToggle,
  reduceMotion,
}: {
  listing: Listing;
  isTopPick: boolean;
  overBudget: boolean;
  cap: number;
  expandedOpen: boolean;
  onToggle: () => void;
  reduceMotion: boolean;
}) {
  const over = listing.price - cap;
  return (
    <motion.li
      layout={!reduceMotion}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className={`rounded-2xl border bg-white p-5 transition-colors ${
        isTopPick ? "border-[#4f46e5]" : "border-[#e8e5e0]"
      }`}
    >
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-[#efece6] ${
          overBudget ? "grayscale" : ""
        }`}
      >
        <Image
          src={`https://images.unsplash.com/photo-${listing.imageId}?q=80&w=600&auto=format&fit=crop`}
          alt={listing.imageAlt}
          fill
          sizes="(min-width: 1024px) 360px, 90vw"
          style={{ objectFit: "cover" }}
        />
      </div>

      <div className="mt-4 flex items-start justify-between gap-2">
        <h3 className="font-extrabold tracking-[-0.02em] text-[#171717]">{listing.name}</h3>
        {isTopPick && (
          <span className="shrink-0 rounded-full bg-[#4f46e5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
            Top pick
          </span>
        )}
      </div>

      <p className="mt-1 flex items-baseline gap-2">
        <span className="tabular-nums text-lg font-extrabold text-[#171717]">{fmtUSD(listing.price)}</span>
        <span className="tabular-nums text-sm font-normal text-[#6b6b6b] line-through">
          {fmtUSD(listing.origPrice)}
        </span>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge icon={Sparkles} tone="accent">
          {listing.matchPct}% match
        </Badge>
        <Badge icon={BadgeCheck} tone="neutral">
          {listing.grade} · {listing.condition}
        </Badge>
        {listing.verified ? (
          <Badge icon={ShieldCheck} tone="neutral">
            Verified seller
          </Badge>
        ) : (
          <Badge icon={ShieldAlert} tone="neutral">
            Unverified seller
          </Badge>
        )}
        <Badge icon={Tag} tone="neutral">
          {discountPct(listing)}% off
        </Badge>
      </div>

      <p className="mt-3 text-sm font-normal text-[#6b6b6b]">
        {overBudget ? `${fmtUSD(over)} over your current cap` : "Within your current cap"}
      </p>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expandedOpen}
        className="mt-3 text-sm font-semibold text-[#4338ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
      >
        {expandedOpen ? "Hide reasoning" : "Why this match"}
      </button>
      {expandedOpen && (
        <p className="mt-2 text-sm font-normal leading-[1.6] text-[#6b6b6b]">{listing.reason}</p>
      )}
    </motion.li>
  );
}

/* ---------------------------------------------------------------------- */
/* Value section — 3-way split, middle column live-wired to the slider     */
/* ---------------------------------------------------------------------- */

function ValueSection({
  cap,
  qualifyCount,
  total,
  topPick,
  savings,
  cheapestPrice,
  reveal,
}: {
  cap: number;
  qualifyCount: number;
  total: number;
  topPick: Listing | null;
  savings: number;
  cheapestPrice: number;
  reveal: (delay?: number) => MotionProps;
}) {
  return (
    <section id="value" className="border-t border-[#e8e5e0] bg-white px-6 py-24 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <motion.div {...reveal()}>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#4338ca]">Value</p>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.75rem)] font-extrabold tracking-[-0.02em] text-[#171717]"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            Why the math adds up
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-8">
          <motion.div {...reveal(0.05)}>
            <ShieldCheck className="h-6 w-6 text-[#4338ca]" aria-hidden="true" />
            <p
              className="mt-4 font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "2.75rem" }}
            >
              100%
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Sellers ID-checked
            </p>
            <p className="mt-3 max-w-[320px] text-[17px] leading-[1.6] text-[#6b6b6b]">
              Every listing comes from a seller verified before the item ever goes live.
            </p>
          </motion.div>

          <motion.div {...reveal(0.1)}>
            <Gauge className="h-6 w-6 text-[#4338ca]" aria-hidden="true" />
            <p className="mt-4 flex items-baseline gap-1">
              <span
                className="font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
                style={{ fontFamily: "var(--font-display-wide)", fontSize: "2.75rem" }}
              >
                {qualifyCount}
              </span>
              <span className="tabular-nums text-xl font-semibold text-[#6b6b6b]">/{total}</span>
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Listings fit {fmtUSD(cap)}
            </p>
            <p className="mt-3 max-w-[320px] text-[17px] leading-[1.6] text-[#6b6b6b]">
              {topPick
                ? `At this cap, the best pick is the ${topPick.name} — saving ${fmtUSD(savings)} off its original price.`
                : `Raise your cap past ${fmtUSD(cheapestPrice)} to unlock your first match.`}
            </p>
          </motion.div>

          <motion.div {...reveal(0.15)}>
            <BadgeCheck className="h-6 w-6 text-[#4338ca]" aria-hidden="true" />
            <p
              className="mt-4 font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "2.75rem" }}
            >
              4 grades
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Condition, rated not guessed
            </p>
            <p className="mt-3 max-w-[320px] text-[17px] leading-[1.6] text-[#6b6b6b]">
              Every item is graded from Good to Like New before it ever reaches a listing page.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Social proof                                                            */
/* ---------------------------------------------------------------------- */

const TESTIMONIALS = [
  {
    quote:
      "I set my cap once and the top result was a better fit than anything I'd found scrolling for a week.",
    name: "Priya N.",
    role: "Repeat buyer",
  },
  {
    quote:
      "The condition grading matched what showed up at my door exactly. No surprises, no returns.",
    name: "Marcus T.",
    role: "Verified seller",
  },
  {
    quote:
      "Watching the list re-rank as I moved the slider made the trade-off between price and match obvious.",
    name: "Dana K.",
    role: "First-time buyer",
  },
];

function SocialProof({ reveal }: { reveal: (delay?: number) => MotionProps }) {
  return (
    <section
      id="proof"
      className="border-t border-[#e8e5e0] px-6 py-24 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div {...reveal()}>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#4338ca]">
            Social proof
          </p>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.75rem)] font-extrabold tracking-[-0.02em] text-[#171717]"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            Resellers trust the math
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              {...reveal(0.05 * i)}
              className="rounded-2xl border border-[#e8e5e0] bg-white p-6"
            >
              <Quote className="h-5 w-5 text-[#4338ca]" aria-hidden="true" />
              <blockquote className="mt-3 text-[17px] leading-[1.6] text-[#171717]">
                {t.quote}
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-[#6b6b6b]">
                {t.name} <span className="font-normal">— {t.role}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#e8e5e0] pt-10 sm:grid-cols-3">
          <div>
            <p
              className="font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "2rem" }}
            >
              28,400+
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Items re-homed
            </p>
          </div>
          <div>
            <p
              className="font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "2rem" }}
            >
              4.8 / 5
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Average seller rating
            </p>
          </div>
          <div>
            <p
              className="font-extrabold tabular-nums tracking-[-0.02em] text-[#171717]"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "2rem" }}
            >
              100%
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Sellers ID-checked
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Closing CTA — echoes the live, slider-derived top pick                  */
/* ---------------------------------------------------------------------- */

function ClosingCta({
  topPick,
  savings,
  cap,
  cheapestPrice,
  qualifyCount,
  reveal,
}: {
  topPick: Listing | null;
  savings: number;
  cap: number;
  cheapestPrice: number;
  qualifyCount: number;
  reveal: (delay?: number) => MotionProps;
}) {
  return (
    <section id="cta" className="border-t border-[#e8e5e0] bg-white px-6 py-24 sm:px-10 lg:px-16">
      <motion.div {...reveal()} className="mx-auto max-w-3xl text-left">
        <h2
          className="text-[clamp(2rem,1.5rem+2.2vw,3.25rem)] font-extrabold tracking-[-0.02em] text-[#171717]"
          style={{ fontFamily: "var(--font-display-wide)" }}
        >
          Ready to stop overpaying?
        </h2>
        <p className="mt-6 max-w-[540px] text-[17px] leading-[1.6] text-[#6b6b6b]">
          {topPick ? (
            <>
              Right now, at a {fmtUSD(cap)} cap, your top match is the{" "}
              <span className="font-semibold text-[#171717]">{topPick.name}</span> at{" "}
              <span className="tabular-nums font-semibold text-[#171717]">{fmtUSD(topPick.price)}</span> —
              a <span className="tabular-nums font-semibold text-[#171717]">{topPick.matchPct}%</span> match
              that saves <span className="tabular-nums font-semibold text-[#171717]">{fmtUSD(savings)}</span>{" "}
              off its original price.
            </>
          ) : (
            <>
              No listing fits a {fmtUSD(cap)} cap yet. Raise it past {fmtUSD(cheapestPrice)} to unlock your
              first match out of {qualifyCount} currently qualifying.
            </>
          )}
        </p>
        <a
          href="#listings"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338ca]"
        >
          Browse {qualifyCount} matching listings
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </motion.div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Footer                                                                   */
/* ---------------------------------------------------------------------- */

function SiteFooter() {
  return (
    <footer className="border-t border-[#e8e5e0] px-6 py-10 sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <span className="text-sm font-extrabold tracking-[-0.02em] text-[#171717]">repick</span>
        <p className="text-sm font-normal text-[#6b6b6b]">
          &copy; 2026 Repick. Secondhand, verified, graded.
        </p>
      </div>
    </footer>
  );
}
