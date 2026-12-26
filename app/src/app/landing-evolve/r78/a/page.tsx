"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Quote,
  Shirt,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from "lucide-react";

/* ----------------------------------------------------------------------- */
/* Hydration-safe mount gate — whileInView must never ship literal         */
/* opacity:0 for a user whose JS hasn't hydrated yet. useReducedMotion()   */
/* alone doesn't protect against that, so sections below the Hero check    */
/* this before letting framer-motion own the initial style.                */
/* ----------------------------------------------------------------------- */
function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/* ----------------------------------------------------------------------- */
/* Fixed vocabulary — three facet groups ("the 3-way split"). All data is  */
/* a constant, deterministic table; nothing here is randomised.            */
/* ----------------------------------------------------------------------- */
const STYLE_TAGS = ["Oversized", "Minimal", "Workwear", "Cropped"] as const;
const FIT_TAGS = ["Relaxed", "Tailored", "Structured"] as const;
const SOURCE_TAGS = ["Premium", "Streetwear", "Essential"] as const;
const ALL_TAGS = [...STYLE_TAGS, ...FIT_TAGS, ...SOURCE_TAGS] as const;
type TagName = (typeof ALL_TAGS)[number];

const DEFAULT_TAGS: TagName[] = ["Oversized", "Relaxed", "Essential"];

type Listing = {
  id: string;
  name: string;
  icon: typeof Shirt;
  tint: string;
  facets: TagName[];
  grade: string;
  rating: number;
  verified: boolean;
  before: number;
  after: number;
  previewMatch: number;
};

const LISTINGS: Listing[] = [
  {
    id: "field-jacket",
    name: "Waxed Field Jacket",
    icon: Layers,
    tint: "bg-[#F5F3FF]",
    facets: ["Oversized", "Workwear", "Relaxed", "Essential"],
    grade: "Grade A",
    rating: 4.9,
    verified: true,
    before: 168,
    after: 96,
    previewMatch: 93,
  },
  {
    id: "wide-leg-denim",
    name: "Wide-Leg Raw Denim",
    icon: Shirt,
    tint: "bg-[#F4F4F5]",
    facets: ["Oversized", "Minimal", "Relaxed", "Premium"],
    grade: "Grade A−",
    rating: 4.8,
    verified: true,
    before: 128,
    after: 71,
    previewMatch: 89,
  },
  {
    id: "tailored-trench",
    name: "Tailored Wool Trench",
    icon: Layers,
    tint: "bg-[#F4F4F5]",
    facets: ["Minimal", "Tailored", "Structured", "Premium"],
    grade: "Grade B+",
    rating: 4.7,
    verified: true,
    before: 210,
    after: 134,
    previewMatch: 81,
  },
  {
    id: "cropped-knit",
    name: "Cropped Merino Knit",
    icon: Shirt,
    tint: "bg-[#F5F3FF]",
    facets: ["Cropped", "Minimal", "Tailored", "Essential"],
    grade: "Grade A",
    rating: 4.9,
    verified: true,
    before: 84,
    after: 52,
    previewMatch: 95,
  },
  {
    id: "canvas-workwear",
    name: "Canvas Workwear Jacket",
    icon: Layers,
    tint: "bg-[#F4F4F5]",
    facets: ["Workwear", "Oversized", "Structured", "Streetwear"],
    grade: "Grade B+",
    rating: 4.6,
    verified: true,
    before: 152,
    after: 89,
    previewMatch: 77,
  },
  {
    id: "pleated-trousers",
    name: "Pleated Wool Trousers",
    icon: Shirt,
    tint: "bg-[#F5F3FF]",
    facets: ["Tailored", "Structured", "Minimal", "Premium"],
    grade: "Grade A−",
    rating: 4.8,
    verified: true,
    before: 118,
    after: 69,
    previewMatch: 85,
  },
];

const PREVIEW_LISTINGS = LISTINGS.slice(0, 4);

function discountPct(before: number, after: number) {
  return Math.round(((before - after) / before) * 100);
}

/** Pure, deterministic match score — a function of the current tag set only. */
function matchScore(listing: Listing, selected: TagName[]): number {
  if (selected.length === 0) {
    return listing.previewMatch;
  }
  const hit = selected.filter((tag) => listing.facets.includes(tag)).length;
  return Math.round((hit / selected.length) * 100);
}

function GarmentArt({ listing }: { listing: Listing }) {
  const Icon = listing.icon;
  return (
    <div
      className={`relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#E4E4E7] ${listing.tint}`}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon aria-hidden="true" strokeWidth={1.25} className="h-16 w-16 text-[#52525B]/70" />
      </div>
    </div>
  );
}

function RevealSection({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  const hydrated = useHydrated();
  return (
    <motion.section
      id={id}
      className={className}
      initial={hydrated ? { opacity: 0, y: 16 } : false}
      whileInView={hydrated ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]";

export default function Page() {
  const [selected, setSelected] = useState<TagName[]>(DEFAULT_TAGS);

  function toggleTag(tag: TagName) {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  const ranked = useMemo(() => {
    return LISTINGS.map((listing) => ({
      listing,
      score: matchScore(listing, selected),
    })).sort((a, b) => b.score - a.score || a.listing.name.localeCompare(b.listing.name));
  }, [selected]);

  const surviving = ranked.filter((r) => r.score > 0 || selected.length === 0);
  const avgMatch =
    surviving.length > 0
      ? Math.round(surviving.reduce((sum, r) => sum + r.score, 0) / surviving.length)
      : 0;

  const selectionLabel =
    selected.length > 0 ? selected.join(" · ") : "nothing picked yet";

  return (
    <>
      <a
        href="#main"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[#0B0B0F] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white ${focusRing}`}
      >
        Skip to main content
      </a>

      <div id="top" className="min-h-screen bg-white text-[#0B0B0F]">
        {/* ------------------------------------------------------------- */}
        {/* Persistent header — logo, nav, visible CTA                     */}
        {/* ------------------------------------------------------------- */}
        <header className="sticky top-0 z-50 border-b border-[#E4E4E7] bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <a
              href="#top"
              className={`flex items-center gap-2 rounded-sm py-2 font-extrabold text-[19px] tracking-[-0.02em] ${focusRing}`}
              style={{ fontFamily: "var(--font-display-wide)" }}
            >
              <span className="inline-block h-2 w-2 rounded-full bg-[#7C3AED]" aria-hidden="true" />
              Fernway
            </a>
            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-8 text-sm font-semibold text-[#3F3F46]">
                <li>
                  <a href="#preview" className={`inline-block rounded-sm py-2 hover:text-[#0B0B0F] ${focusRing}`}>
                    Listings
                  </a>
                </li>
                <li>
                  <a href="#match" className={`inline-block rounded-sm py-2 hover:text-[#0B0B0F] ${focusRing}`}>
                    How matching works
                  </a>
                </li>
                <li>
                  <a href="#proof" className={`inline-block rounded-sm py-2 hover:text-[#0B0B0F] ${focusRing}`}>
                    Verification
                  </a>
                </li>
              </ul>
            </nav>
            <a
              href="#match"
              className={`rounded-full bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9] ${focusRing}`}
            >
              Start matching
            </a>
          </div>
        </header>

        <main id="main">
          {/* ----------------------------------------------------------- */}
          {/* HERO — proof cards are children of this same section, not a  */}
          {/* separate component below it.                                 */}
          {/* ----------------------------------------------------------- */}
          <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6D28D9]">
                  AI-curated secondhand
                </p>
                <h1
                  className="mt-5 text-[#0B0B0F]"
                  style={{
                    fontFamily: "var(--font-display-wide)",
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.02,
                    fontSize: "clamp(2.75rem, 2rem + 4vw, 5.5rem)",
                  }}
                >
                  Secondhand, sorted by what actually fits you.
                </h1>
                <p
                  className="mt-6 font-normal text-[17px] leading-[1.6] text-[#3F3F46]"
                  style={{ maxWidth: "540px" }}
                >
                  Fernway reads your style, fit and source preferences, then ranks real listings by
                  match percentage — not recency. Every piece carries a condition grade and a
                  verified-seller check before it ever reaches your feed.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#match"
                    className={`inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] ${focusRing}`}
                  >
                    Find my matches
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                  <a
                    href="#preview"
                    className={`inline-flex items-center gap-1 rounded-sm py-2 text-sm font-semibold text-[#0B0B0F] hover:text-[#6D28D9] ${focusRing}`}
                  >
                    See today&apos;s drop
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Proof cards — match%, grade, verification, before/after — all inside Hero. */}
              <div className="lg:col-span-5">
                <div className="flex flex-col gap-4 sm:flex-row lg:flex-col">
                  <div className="flex-1 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-[0_1px_0_0_#E4E4E7]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52525B]">
                      Fig. 01 — Waxed Field Jacket
                    </p>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                          AI match
                        </dt>
                        <dd
                          className="mt-1 font-extrabold tabular-nums text-[#0B0B0F]"
                          style={{ fontSize: "32px", letterSpacing: "-0.02em" }}
                        >
                          93%
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                          Condition
                        </dt>
                        <dd className="mt-1 inline-flex w-fit items-center rounded-full border border-[#E4E4E7] px-2.5 py-1 text-sm font-semibold text-[#0B0B0F]">
                          Grade A
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex-1 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-6">
                    <dl className="grid grid-cols-1 gap-4">
                      <div className="flex items-center gap-2">
                        <dt className="flex items-center gap-1.5 text-sm font-semibold text-[#0B0B0F]">
                          <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#6D28D9]" />
                          Seller verified
                        </dt>
                        <dd className="ml-auto text-sm font-semibold tabular-nums text-[#3F3F46]">
                          4.9 / 5
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                          Price
                        </dt>
                        <dd className="mt-1 flex items-baseline gap-2 tabular-nums">
                          <span className="text-sm text-[#52525B] line-through">$168</span>
                          <span className="text-xl font-extrabold text-[#0B0B0F]">$96</span>
                          <span className="rounded-full bg-[#F5F3FF] px-2 py-0.5 text-xs font-semibold text-[#6D28D9]">
                            −43%
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ----------------------------------------------------------- */}
          {/* PRODUCT PREVIEW — 3-4 cards, always-visible tags/badges      */}
          {/* ----------------------------------------------------------- */}
          <RevealSection id="preview" className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <h2
                    className="font-extrabold tracking-[-0.02em] text-[#0B0B0F]"
                    style={{ fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.75rem)", fontFamily: "var(--font-display-wide)" }}
                  >
                    Today&apos;s drop
                  </h2>
                  <p className="mt-2 max-w-[460px] text-[15px] leading-[1.6] text-[#3F3F46]">
                    Four listings from this week&apos;s intake. Every tag, grade and badge below is
                    printed on the card — nothing here needs a hover to appear.
                  </p>
                </div>
                <p className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52525B] sm:block">
                  Fig. 02 — live intake
                </p>
              </div>

              <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {PREVIEW_LISTINGS.map((listing) => {
                  const pct = discountPct(listing.before, listing.after);
                  return (
                    <li
                      key={listing.id}
                      className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-4"
                    >
                      <GarmentArt listing={listing} />
                      <h3 className="mt-4 text-[15px] font-semibold text-[#0B0B0F]">
                        {listing.name}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {listing.facets.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[11px] font-semibold text-[#6D28D9]"
                          >
                            <Tag aria-hidden="true" className="h-3 w-3" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="rounded-full border border-[#E4E4E7] px-2 py-0.5 text-[#0B0B0F]">
                          {listing.grade}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] px-2 py-0.5 text-[#0B0B0F]">
                          <ShieldCheck aria-hidden="true" className="h-3 w-3 text-[#6D28D9]" />
                          Verified
                        </span>
                        <span className="ml-auto tabular-nums text-[#52525B]">
                          {listing.previewMatch}% match
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline gap-2 border-t border-[#E4E4E7] pt-3 tabular-nums">
                        <span className="text-sm text-[#52525B] line-through">${listing.before}</span>
                        <span className="text-lg font-extrabold text-[#0B0B0F]">
                          ${listing.after}
                        </span>
                        <span className="ml-auto rounded-full bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-semibold text-[#3F3F46]">
                          −{pct}%
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </RevealSection>

          {/* ----------------------------------------------------------- */}
          {/* VALUE, 3-WAY SPLIT — tag cloud recomputes signal strips live */}
          {/* ----------------------------------------------------------- */}
          <RevealSection id="match" className="border-t border-[#E4E4E7]">
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6D28D9]">
                    Fig. 03 — closet signal
                  </p>
                  <h2
                    className="mt-4 font-extrabold tracking-[-0.02em] text-[#0B0B0F]"
                    style={{ fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.75rem)", fontFamily: "var(--font-display-wide)" }}
                  >
                    Pick your facets. Watch the match recompute.
                  </h2>
                  <p
                    className="mt-4 text-[15px] leading-[1.6] text-[#3F3F46]"
                    style={{ maxWidth: "460px" }}
                  >
                    Three groups, one closet. Toggle any combination of style, fit and source — the
                    signal strip on every listing below, its rank, and the summary at the bottom of
                    this page all update from the same picks, live.
                  </p>

                  <div className="mt-8 flex flex-col gap-6">
                    <TagGroup
                      legend="Style"
                      tags={STYLE_TAGS}
                      selected={selected}
                      onToggle={toggleTag}
                    />
                    <TagGroup legend="Fit" tags={FIT_TAGS} selected={selected} onToggle={toggleTag} />
                    <TagGroup
                      legend="Source"
                      tags={SOURCE_TAGS}
                      selected={selected}
                      onToggle={toggleTag}
                    />
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0B0B0F]">
                        <span className="tabular-nums">{surviving.length}</span> of{" "}
                        <span className="tabular-nums">{LISTINGS.length}</span> listings respond to
                        your picks
                      </p>
                      <p className="text-sm font-semibold tabular-nums text-[#6D28D9]">
                        {avgMatch}% avg match
                      </p>
                    </div>
                    <div
                      className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E4E4E7]"
                      role="img"
                      aria-label={`Average match across responding listings: ${avgMatch} percent`}
                    >
                      <div
                        className="h-full rounded-full bg-[#7C3AED] transition-[width] duration-300"
                        style={{ width: `${avgMatch}%` }}
                      />
                    </div>
                  </div>

                  <ol className="mt-6 flex flex-col gap-3">
                    {ranked.map(({ listing, score }, index) => (
                      <li
                        key={listing.id}
                        className="flex flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
                          <span className="w-5 shrink-0 text-right text-sm font-semibold tabular-nums text-[#52525B]">
                            {index + 1}
                          </span>
                          <span className="text-sm font-semibold text-[#0B0B0F]">
                            {listing.name}
                          </span>
                        </div>

                        <div className="flex flex-1 items-center gap-0.5" aria-hidden="true">
                          {ALL_TAGS.map((tag) => {
                            const isSelected = selected.includes(tag);
                            if (!isSelected) return null;
                            const hit = listing.facets.includes(tag);
                            return (
                              <span
                                key={tag}
                                className={`h-5 w-3 rounded-[2px] ${
                                  hit ? "bg-[#7C3AED]" : "bg-[#E4E4E7]"
                                }`}
                                title={tag}
                              />
                            );
                          })}
                          {selected.length === 0 && (
                            <span className="text-xs text-[#52525B]">baseline ranking</span>
                          )}
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#0B0B0F] sm:w-24 sm:text-right">
                          {score}% match
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </RevealSection>

          {/* ----------------------------------------------------------- */}
          {/* SOCIAL PROOF                                                 */}
          {/* ----------------------------------------------------------- */}
          <RevealSection id="proof" className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6D28D9]">
                Fig. 04 — in the field
              </p>
              <h2
                className="mt-4 font-extrabold tracking-[-0.02em] text-[#0B0B0F]"
                style={{ fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.75rem)", fontFamily: "var(--font-display-wide)" }}
              >
                Checked by people who kept the piece.
              </h2>

              <dl className="mt-10 grid grid-cols-1 gap-8 border-y border-[#E4E4E7] py-8 sm:grid-cols-3">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                    Average rating
                  </dt>
                  <dd className="mt-2 flex items-baseline gap-1 font-extrabold tabular-nums text-[#0B0B0F]" style={{ fontSize: "40px", letterSpacing: "-0.02em" }}>
                    4.9
                    <span className="text-base font-normal text-[#52525B]">/5</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                    Verified sellers
                  </dt>
                  <dd className="mt-2 font-extrabold tabular-nums text-[#0B0B0F]" style={{ fontSize: "40px", letterSpacing: "-0.02em" }}>
                    2,340
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
                    Items returned
                  </dt>
                  <dd className="mt-2 font-extrabold tabular-nums text-[#0B0B0F]" style={{ fontSize: "40px", letterSpacing: "-0.02em" }}>
                    1.8%
                  </dd>
                </div>
              </dl>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {[
                  {
                    quote:
                      "The grade matched the photos exactly. First secondhand coat I didn't need to send back.",
                    name: "Priya N.",
                    role: "Verified buyer",
                  },
                  {
                    quote:
                      "I picked three tags and the ranking actually moved. It wasn't just a filter — the match number changed.",
                    name: "Theo B.",
                    role: "Verified buyer",
                  },
                  {
                    quote:
                      "Selling through Fernway took the guesswork out of grading. Buyers stopped asking for extra photos.",
                    name: "Mara K.",
                    role: "Verified seller",
                  },
                ].map((t) => (
                  <figure
                    key={t.name}
                    className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-6"
                  >
                    <Quote aria-hidden="true" className="h-5 w-5 text-[#6D28D9]" />
                    <blockquote className="mt-3 flex-1 text-[15px] leading-[1.6] text-[#27272A]">
                      {t.quote}
                    </blockquote>
                    <figcaption className="mt-4 flex items-center gap-2 text-sm">
                      <Users aria-hidden="true" className="h-4 w-4 text-[#52525B]" />
                      <span className="font-semibold text-[#0B0B0F]">{t.name}</span>
                      <span className="text-[#52525B]">· {t.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </RevealSection>

          {/* ----------------------------------------------------------- */}
          {/* CLOSING CTA — echoes the live tag-match state, not a literal */}
          {/* ----------------------------------------------------------- */}
          <RevealSection className="border-t border-[#E4E4E7]">
            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start gap-8 rounded-3xl bg-[#0B0B0F] p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-[560px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C4B5FD]">
                    Fig. 05 — your closet, as picked above
                  </p>
                  <h2
                    className="mt-4 font-extrabold tracking-[-0.02em] text-white"
                    style={{ fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.5rem)", fontFamily: "var(--font-display-wide)" }}
                  >
                    {selected.length > 0
                      ? `${surviving.length} listings match ${selectionLabel}.`
                      : "Pick a few tags above to see your matches."}
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#D4D4D8]">
                    That&apos;s a <span className="font-semibold tabular-nums text-white">{avgMatch}%</span> average
                    match across the listings still responding to your picks — graded, verified, and
                    priced before/after, exactly as shown above.
                  </p>
                </div>
                <a
                  href="#match"
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
                >
                  See my {surviving.length} matches
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>
          </RevealSection>
        </main>

        <footer className="border-t border-[#E4E4E7]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 text-sm text-[#52525B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <p className="flex items-center gap-2 font-semibold text-[#0B0B0F]">
              <Star aria-hidden="true" className="h-4 w-4 text-[#6D28D9]" />
              Fernway
            </p>
            <p>Graded, verified, matched — every listing, every time.</p>
          </div>
        </footer>
      </div>
    </>
  );
}

function TagGroup({
  legend,
  tags,
  selected,
  onToggle,
}: {
  legend: string;
  tags: readonly TagName[];
  selected: TagName[];
  onToggle: (tag: TagName) => void;
}) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52525B]">
        {legend}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {tags.map((tag) => {
          const isSelected = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(tag)}
              className={`${focusRing} min-h-[40px] rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                isSelected
                  ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                  : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#C4B5FD] hover:text-[#6D28D9]"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
