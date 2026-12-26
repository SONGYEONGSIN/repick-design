"use client";

import type { ElementType, ReactNode } from "react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  CircleCheckBig,
  CircleX,
  Droplets,
  Footprints,
  Funnel,
  Gauge,
  Layers,
  Menu,
  Package,
  Quote,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Shirt,
  Sparkles,
  Star,
  Watch,
  X,
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/* Tokens (kept local since this route is isolated from the shared theme) */
/* ---------------------------------------------------------------------- */

const INK = "#0E0E10";
const MUTED = "#6B6B70";
const BORDER = "#E7E5E2";
const BG = "#FAFAF9";
const SURFACE = "#FFFFFF";
const TINT = "#FBE3CC";
const ACCENT_700 = "#A8450A"; // text / small-text-on-fill safe, button fill
const ACCENT_500 = "#D9731A"; // decorative / large-text / non-text only

const FOCUS =
  "outline-none focus-visible:shadow-[0_0_0_3px_rgba(168,69,10,0.55)]";

/* ---------------------------------------------------------------------- */
/* Hydration-safe scroll reveal — never used on the Hero itself.          */
/* ---------------------------------------------------------------------- */

function subscribeNoop() {
  return () => {};
}

function useMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const mounted = useMounted();
  if (!mounted) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------------- */
/* Shared bits                                                            */
/* ---------------------------------------------------------------------- */

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p
      className="text-[11px] font-semibold uppercase tracking-[0.28em]"
      style={{ color: ACCENT_700 }}
    >
      {children}
    </p>
  );
}

function SectionCaption({ children }: { children: ReactNode }) {
  return (
    <p
      className="text-[10px] font-semibold uppercase tracking-[0.16em]"
      style={{ color: MUTED }}
    >
      {children}
    </p>
  );
}

function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 ${FOCUS}`}
      style={{ backgroundColor: ACCENT_700 }}
    >
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

/* ---------------------------------------------------------------------- */
/* Header                                                                 */
/* ---------------------------------------------------------------------- */

const NAV_LINKS = [
  { href: "#listings", label: "Live listings" },
  { href: "#sieve", label: "How it works" },
  { href: "#proof", label: "Trust" },
];

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{ borderColor: BORDER, backgroundColor: "rgba(250,250,249,0.9)", backdropFilter: "blur(8px)" }}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 sm:px-8 lg:px-10">
        <a
          href="#top"
          className={`flex items-center gap-2 rounded-md ${FOCUS}`}
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: ACCENT_700 }}
            aria-hidden="true"
          >
            <Funnel className="h-4 w-4 text-white" />
          </span>
          <span
            className="text-[15px] font-semibold tracking-[-0.01em]"
            style={{ color: INK }}
          >
            Meshgrade
          </span>
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`inline-flex items-center rounded-md py-2 text-[14px] font-semibold ${FOCUS}`}
                  style={{ color: MUTED }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <PrimaryButton href="#listings">Browse verified listings</PrimaryButton>
          </div>
          <button
            type="button"
            className={`flex h-11 w-11 items-center justify-center rounded-full border md:hidden ${FOCUS}`}
            style={{ borderColor: BORDER, color: INK }}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
            <span className="sr-only font-semibold">
              {open ? "Close menu" : "Open menu"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="border-t md:hidden"
          style={{ borderColor: BORDER, backgroundColor: SURFACE }}
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-md px-2 py-2 text-[15px] font-semibold ${FOCUS}`}
                    style={{ color: INK }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href="#listings"
                  onClick={() => setOpen(false)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold text-white ${FOCUS}`}
                  style={{ backgroundColor: ACCENT_700 }}
                >
                  Browse verified listings
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

/* ---------------------------------------------------------------------- */
/* Hero — proof card is rendered INSIDE this component, same section.      */
/* ---------------------------------------------------------------------- */

function Hero() {
  return (
    <section id="top" className="relative" style={{ backgroundColor: BG }}>
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 px-6 pt-14 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pt-20 lg:pb-28">
        {/* Left: headline */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <Eyebrow>AI-curated secondhand</Eyebrow>
            <SectionCaption>No. 01 — Verification</SectionCaption>
          </div>

          <h1
            className="mt-5 font-extrabold text-[#0E0E10]"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              fontSize: "clamp(2.75rem, 1.6rem + 4.6vw, 5.5rem)",
              lineHeight: 0.98,
              letterSpacing: "-0.02em",
            }}
          >
            Secondhand,
            <br />
            checked line by line.
          </h1>

          <p
            className="mt-6 max-w-[32rem] text-[17px] font-normal"
            style={{ color: MUTED, lineHeight: 1.6 }}
          >
            Meshgrade runs every listing through the same five-layer
            inspection before it reaches you, and tells you exactly which
            layers it passed, not just a score.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <PrimaryButton href="#listings">Browse verified listings</PrimaryButton>
            <a
              href="#sieve"
              className={`inline-flex items-center rounded-md py-2 text-[14px] font-semibold ${FOCUS}`}
              style={{ color: INK }}
            >
              See the inspection live →
            </a>
          </div>
        </div>

        {/* Right: proof card — child of Hero, not a sibling section */}
        <div className="lg:col-span-5">
          <div
            className="rounded-2xl border p-4 shadow-[0_18px_40px_-28px_rgba(14,14,16,0.45)]"
            style={{ borderColor: BORDER, backgroundColor: SURFACE }}
          >
            <SectionCaption>Fig. 01 — Listing #58214, scanned Dec 2026</SectionCaption>

            <div
              className="mt-3 flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl"
              style={{ backgroundColor: TINT }}
            >
              <Shirt className="h-10 w-10" style={{ color: ACCENT_700 }} aria-hidden="true" />
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: ACCENT_700 }}
              >
                Outerwear
              </span>
            </div>

            <p className="mt-4 text-[16px] font-semibold" style={{ color: INK }}>
              Mariner Field Jacket
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold tabular-nums"
                style={{ backgroundColor: TINT, color: ACCENT_700 }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                96% match
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold"
                style={{ borderColor: BORDER, color: INK }}
              >
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Grade A-
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold"
                style={{ borderColor: BORDER, color: INK }}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified seller
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span
                className="text-[15px] font-normal tabular-nums line-through"
                style={{ color: MUTED }}
              >
                $340
              </span>
              <span
                className="text-[22px] font-extrabold tabular-nums"
                style={{ color: ACCENT_700 }}
              >
                $214
              </span>
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                style={{ backgroundColor: "#F4F4F3", color: INK }}
              >
                37% off
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Product preview                                                        */
/* ---------------------------------------------------------------------- */

interface Listing {
  id: string;
  name: string;
  category: string;
  icon: ElementType;
  match: number;
  grade: string;
  original: number;
  sale: number;
  tags: string[];
}

const LISTINGS: Listing[] = [
  {
    id: "jacket",
    name: "Mariner Field Jacket",
    category: "Outerwear",
    icon: Shirt,
    match: 96,
    grade: "A-",
    original: 340,
    sale: 214,
    tags: ["Matches your saved style", "Seam wear within grade"],
  },
  {
    id: "tote",
    name: "Lowell Leather Tote",
    category: "Bags",
    icon: ShoppingBag,
    match: 91,
    grade: "B+",
    original: 280,
    sale: 176,
    tags: ["Similar brand, past purchase", "Hardware fully functional"],
  },
  {
    id: "sneakers",
    name: "Arcframe Sneaker 9.5",
    category: "Footwear",
    icon: Footprints,
    match: 88,
    grade: "A",
    original: 150,
    sale: 98,
    tags: ["Size you've bought before", "Sole wear below 10%"],
  },
  {
    id: "watch",
    name: "Solstice Chrono Watch",
    category: "Accessories",
    icon: Watch,
    match: 93,
    grade: "B",
    original: 410,
    sale: 255,
    tags: ["Movement tested by hand", "Box & papers included"],
  },
];

function ListingCard({ listing }: { listing: Listing }) {
  const discount = Math.round(
    ((listing.original - listing.sale) / listing.original) * 100,
  );
  const Icon = listing.icon;

  return (
    <div
      className="flex h-full flex-col rounded-2xl border p-4"
      style={{ borderColor: BORDER, backgroundColor: SURFACE }}
    >
      <div
        className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl"
        style={{ backgroundColor: "#F4EFE8" }}
      >
        <Icon className="h-10 w-10" style={{ color: MUTED }} aria-hidden="true" />
        <span
          className="text-[10px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: MUTED }}
        >
          {listing.category}
        </span>
      </div>

      <h3 className="mt-4 text-[15px] font-semibold" style={{ color: INK }}>
        {listing.name}
      </h3>

      <div className="mt-3 flex flex-wrap gap-2">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums"
          style={{ backgroundColor: TINT, color: ACCENT_700 }}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {listing.match}% match
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
          style={{ borderColor: BORDER, color: INK }}
        >
          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
          Grade {listing.grade}
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
          style={{ borderColor: BORDER, color: INK }}
        >
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          Verified
        </span>
      </div>

      <ul className="mt-3 flex flex-col gap-1">
        {listing.tags.map((tag) => (
          <li
            key={tag}
            className="text-[12px] font-normal"
            style={{ color: MUTED, lineHeight: 1.5 }}
          >
            {tag}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-baseline gap-2 pt-2" style={{ marginTop: "auto" }}>
        <span
          className="text-[13px] font-normal tabular-nums line-through"
          style={{ color: MUTED }}
        >
          ${listing.original}
        </span>
        <span
          className="text-[18px] font-extrabold tabular-nums"
          style={{ color: ACCENT_700 }}
        >
          ${listing.sale}
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
          style={{ backgroundColor: "#F4F4F3", color: INK }}
        >
          {discount}% off
        </span>
      </div>
    </div>
  );
}

function ProductPreview() {
  return (
    <section
      id="listings"
      className="border-t"
      style={{ borderColor: BORDER, backgroundColor: BG }}
    >
      <div className="mx-auto max-w-[1200px] px-6 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <Eyebrow>Today&apos;s queue</Eyebrow>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-extrabold"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              color: INK,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}
          >
            What&apos;s live right now
          </h2>
          <p
            className="mt-3 max-w-[32rem] text-[16px] font-normal"
            style={{ color: MUTED, lineHeight: 1.6 }}
          >
            Four listings, same tags every time: AI match reason, condition
            grade, seller verification, and the discount, right next to the
            sticker price.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.map((listing, i) => (
            <Reveal key={listing.id} delay={i * 0.05}>
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Sieve — the layered pass/fail funnel                                   */
/* ---------------------------------------------------------------------- */

const POOL = 240;

type LayerId = "authenticity" | "hardware" | "material" | "cleanliness" | "packaging";

interface SieveLayer {
  id: LayerId;
  label: string;
  description: string;
  passRate: number;
  listingPasses: boolean;
  icon: ElementType;
}

const LAYERS: SieveLayer[] = [
  {
    id: "authenticity",
    label: "Authenticity check",
    description: "Serials, stitching, and hardware stamps cross-checked against maker records.",
    passRate: 0.82,
    listingPasses: true,
    icon: ScanLine,
  },
  {
    id: "hardware",
    label: "Hardware function",
    description: "Zips, clasps, hinges, and moving parts tested by hand.",
    passRate: 0.76,
    listingPasses: true,
    icon: Gauge,
  },
  {
    id: "material",
    label: "Material wear",
    description: "Surface wear measured against the stated condition grade.",
    passRate: 0.88,
    listingPasses: true,
    icon: Layers,
  },
  {
    id: "cleanliness",
    label: "Odor & cleanliness",
    description: "Interior lining and seams inspected for odor and stains.",
    passRate: 0.91,
    listingPasses: true,
    icon: Droplets,
  },
  {
    id: "packaging",
    label: "Original packaging",
    description: "Box, dust bag, and authenticity card accounted for.",
    passRate: 0.64,
    listingPasses: false,
    icon: Package,
  },
];

type ActiveMap = Record<LayerId, boolean>;

const DEFAULT_ACTIVE: ActiveMap = {
  authenticity: true,
  hardware: true,
  material: true,
  cleanliness: true,
  packaging: true,
};

interface FunnelStep {
  layer: SieveLayer;
  isActive: boolean;
  before: number;
  after: number;
}

function computeFunnel(active: ActiveMap) {
  let running = POOL;
  const steps: FunnelStep[] = LAYERS.map((layer) => {
    const isActive = active[layer.id];
    const before = running;
    if (isActive) {
      running = running * layer.passRate;
    }
    return { layer, isActive, before, after: running };
  });

  const survivors = running;
  const survivorsRounded = Math.round(survivors);
  const percent = (survivors / POOL) * 100;

  const activeLayers = LAYERS.filter((l) => active[l.id]);
  const failingActiveLayers = activeLayers.filter((l) => !l.listingPasses);
  const listingSurvives = failingActiveLayers.length === 0;

  return { steps, survivorsRounded, percent, listingSurvives, failingActiveLayers };
}

function LayerToggleVisual({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
      style={{ backgroundColor: active ? ACCENT_700 : BORDER }}
    >
      <span
        className="inline-block h-5 w-5 rounded-full bg-white shadow transition-transform"
        style={{ transform: active ? "translateX(20px)" : "translateX(2px)" }}
      />
    </span>
  );
}

function SieveSection({
  active,
  onToggle,
  result,
}: {
  active: ActiveMap;
  onToggle: (id: LayerId) => void;
  result: ReturnType<typeof computeFunnel>;
}) {
  return (
    <section
      id="sieve"
      className="border-t"
      style={{ borderColor: BORDER, backgroundColor: SURFACE, contain: "layout" }}
    >
      <div className="mx-auto max-w-[1200px] px-6 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <Eyebrow>Live verification</Eyebrow>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-extrabold"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              color: INK,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}
          >
            Run the listing through the sieve
          </h2>
          <p
            className="mt-3 max-w-[32rem] text-[16px] font-normal"
            style={{ color: MUTED, lineHeight: 1.6 }}
          >
            Switch inspection layers on or off. The pool of 240 comparable
            listings, and the jacket&apos;s own result, recalculate as you
            go.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Layers */}
          <div>
            <ul className="flex flex-col gap-3">
              {LAYERS.map((layer) => {
                const isActive = active[layer.id];
                const Icon = layer.icon;
                return (
                  <li key={layer.id}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      onClick={() => onToggle(layer.id)}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-4 text-left transition-colors ${FOCUS}`}
                      style={{
                        borderColor: isActive ? ACCENT_500 : BORDER,
                        backgroundColor: SURFACE,
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon
                          className="h-5 w-5 shrink-0"
                          style={{ color: isActive ? ACCENT_700 : MUTED }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span
                            className="block text-[14px] font-semibold"
                            style={{ color: INK }}
                          >
                            {layer.label}
                          </span>
                          <span
                            className="block text-[12px] font-normal"
                            style={{ color: MUTED, lineHeight: 1.5 }}
                          >
                            {layer.description}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span
                          className="hidden text-[11px] font-semibold tabular-nums tracking-[0.12em] sm:inline"
                          style={{ color: MUTED }}
                        >
                          {Math.round(layer.passRate * 100)}%
                        </span>
                        <LayerToggleVisual active={isActive} />
                      </span>
                    </button>

                    <div className="mt-1.5 flex items-center gap-1.5 px-4 text-[12px] font-normal" style={{ color: MUTED }}>
                      {layer.listingPasses ? (
                        <>
                          <CircleCheckBig
                            className="h-3.5 w-3.5"
                            style={{ color: ACCENT_700 }}
                            aria-hidden="true"
                          />
                          <span>This listing passes this layer.</span>
                        </>
                      ) : (
                        <>
                          <CircleX className="h-3.5 w-3.5" style={{ color: MUTED }} aria-hidden="true" />
                          <span>This listing is flagged here: no original box.</span>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Funnel + verdict */}
          <div className="flex flex-col gap-5">
            <div
              className="rounded-2xl border p-5"
              style={{ borderColor: BORDER, backgroundColor: BG }}
            >
              <SectionCaption>Comparable pool, filtered live</SectionCaption>

              <ol className="mt-4 flex flex-col gap-2">
                <li>
                  <div
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-[12px] font-semibold tabular-nums"
                    style={{ backgroundColor: "#EDEBE8", color: INK }}
                  >
                    <span>Comparable pool</span>
                    <span>{POOL}</span>
                  </div>
                </li>
                {result.steps.map((step) => {
                  const width = Math.max((step.after / POOL) * 100, 18);
                  return (
                    <li key={step.layer.id}>
                      {step.isActive ? (
                        <div
                          className="flex min-w-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold tabular-nums text-white"
                          style={{ width: `${width}%`, backgroundColor: ACCENT_700 }}
                        >
                          <span className="min-w-0 truncate">{step.layer.label}</span>
                          <span className="shrink-0">{Math.round(step.after)}</span>
                        </div>
                      ) : (
                        <div
                          className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-dashed px-3 py-2 text-[12px] font-semibold tabular-nums"
                          style={{ borderColor: BORDER, color: MUTED }}
                        >
                          <span className="min-w-0 truncate">{step.layer.label} — bypassed</span>
                          <span className="shrink-0">{Math.round(step.after)}</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>

              <div className="mt-5 border-t pt-5" style={{ borderColor: BORDER }}>
                <p
                  className="text-[13px] font-semibold uppercase tracking-[0.12em] tabular-nums"
                  style={{ color: MUTED }}
                >
                  Survivors
                </p>
                <p
                  className="mt-1 text-[2.5rem] font-extrabold leading-none tabular-nums"
                  style={{ color: INK }}
                >
                  {result.survivorsRounded}
                  <span className="text-[18px] font-semibold" style={{ color: MUTED }}>
                    {" "}
                    / {POOL}
                  </span>
                </p>
                <p className="mt-1 text-[13px] font-semibold tabular-nums" style={{ color: ACCENT_700 }}>
                  {result.percent.toFixed(1)}% clear the layers you&apos;ve switched on
                </p>
              </div>
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                borderColor: result.listingSurvives ? ACCENT_500 : BORDER,
                backgroundColor: result.listingSurvives ? TINT : "#F4F4F3",
              }}
            >
              <div className="flex items-start gap-3">
                {result.listingSurvives ? (
                  <CircleCheckBig
                    className="h-5 w-5 shrink-0"
                    style={{ color: ACCENT_700 }}
                    aria-hidden="true"
                  />
                ) : (
                  <CircleX className="h-5 w-5 shrink-0" style={{ color: INK }} aria-hidden="true" />
                )}
                <p className="text-[14px] font-semibold" style={{ color: INK, lineHeight: 1.5 }}>
                  {result.listingSurvives
                    ? "Mariner Field Jacket passes every layer you currently have switched on."
                    : `Mariner Field Jacket is filtered out here: it fails ${result.failingActiveLayers
                        .map((l) => l.label)
                        .join(", ")}.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Social proof                                                           */
/* ---------------------------------------------------------------------- */

const STATS = [
  { label: "Comparable listings scanned daily", value: "240" },
  { label: "Average buyer rating", value: "4.8/5" },
  { label: "Verified sellers on the platform", value: "18,400" },
];

const TESTIMONIALS = [
  {
    quote:
      "I turned off the packaging layer just to see. Fine by me, the jacket was never going back in a box.",
    name: "Priya Anand",
    role: "Verified buyer, Outerwear",
  },
  {
    quote:
      "The pool number actually moved when I toggled things. That is the first time a condition grade felt like it meant something.",
    name: "Owen Castillo",
    role: "Verified buyer, Footwear",
  },
  {
    quote:
      "Seeing which exact layer a listing failed, instead of a vague score, is why I stopped shopping around.",
    name: "Mireille Tanaka",
    role: "Verified buyer, Accessories",
  },
];

function Stars() {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="h-3.5 w-3.5" style={{ color: ACCENT_500 }} fill={ACCENT_500} />
      ))}
    </div>
  );
}

function SocialProof() {
  return (
    <section
      id="proof"
      className="border-t"
      style={{ borderColor: BORDER, backgroundColor: BG }}
    >
      <div className="mx-auto max-w-[1200px] px-6 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <Eyebrow>Buyers who checked twice</Eyebrow>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-extrabold"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              color: INK,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}
          >
            Trusted after the fact, not just before it
          </h2>
        </Reveal>

        <Reveal delay={0.05}>
          <div
            className="mt-10 grid grid-cols-1 gap-6 rounded-2xl border p-6 sm:grid-cols-3"
            style={{ borderColor: BORDER, backgroundColor: SURFACE }}
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p
                  className="text-[2rem] font-extrabold tabular-nums tracking-[0.12em]"
                  style={{ color: INK, letterSpacing: "-0.01em" }}
                >
                  {stat.value}
                </p>
                <p className="mt-1 text-[13px] font-normal" style={{ color: MUTED, lineHeight: 1.5 }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.05}>
              <figure
                className="flex h-full flex-col rounded-2xl border p-5"
                style={{ borderColor: BORDER, backgroundColor: SURFACE }}
              >
                <Quote className="h-6 w-6" style={{ color: MUTED }} aria-hidden="true" />
                <blockquote
                  className="mt-3 flex-1 text-[14px] font-normal"
                  style={{ color: INK, lineHeight: 1.6 }}
                >
                  {t.quote}
                </blockquote>
                <figcaption className="mt-4">
                  <Stars />
                  <p className="mt-2 text-[13px] font-semibold" style={{ color: INK }}>
                    {t.name}
                  </p>
                  <p className="text-[12px] font-normal" style={{ color: MUTED }}>
                    {t.role}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Closing CTA — echoes the live sieve state                              */
/* ---------------------------------------------------------------------- */

function ClosingCta({ result }: { result: ReturnType<typeof computeFunnel> }) {
  return (
    <section
      className="border-t"
      style={{ borderColor: BORDER, backgroundColor: SURFACE }}
    >
      <div className="mx-auto max-w-[1200px] px-6 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <div
            className="rounded-2xl border p-8 sm:p-12"
            style={{ borderColor: BORDER, backgroundColor: INK }}
          >
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.28em]"
              style={{ color: "#F3B98A" }}
            >
              Your result, live
            </p>
            <h2
              className="mt-3 max-w-xl text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-extrabold text-white"
              style={{ fontFamily: "var(--font-display-grotesk)", letterSpacing: "-0.02em", lineHeight: 1.08 }}
            >
              Here&apos;s what clears the sieve right now
            </h2>
            <p className="mt-4 max-w-[32rem] text-[16px] font-normal text-white/80" style={{ lineHeight: 1.6 }}>
              With the layers you have switched on,{" "}
              <span className="font-extrabold tabular-nums text-white">
                {result.survivorsRounded} of {POOL}
              </span>{" "}
              comparable listings clear every active check, a{" "}
              <span className="font-extrabold tabular-nums text-white">
                {result.percent.toFixed(1)}%
              </span>{" "}
              pass rate, and the Mariner Field Jacket itself{" "}
              <span className="font-semibold text-white">
                {result.listingSurvives ? "makes it through." : "gets filtered out."}
              </span>
            </p>
            <div className="mt-7">
              <a
                href="#listings"
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold text-white ${FOCUS}`}
                style={{ backgroundColor: ACCENT_700 }}
              >
                Browse verified listings
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- */
/* Footer                                                                 */
/* ---------------------------------------------------------------------- */

function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: BORDER, backgroundColor: BG }}>
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <div className="flex items-center gap-2">
          <Funnel className="h-4 w-4" style={{ color: ACCENT_700 }} aria-hidden="true" />
          <span className="text-[13px] font-semibold" style={{ color: INK }}>
            Meshgrade
          </span>
        </div>
        <p className="text-[12px] font-normal" style={{ color: MUTED }}>
          © 2026 Meshgrade. Secondhand, verified.
        </p>
      </div>
    </footer>
  );
}

/* ---------------------------------------------------------------------- */
/* Page                                                                   */
/* ---------------------------------------------------------------------- */

export default function LandingClient() {
  const [active, setActive] = useState<ActiveMap>(DEFAULT_ACTIVE);

  const result = useMemo(() => computeFunnel(active), [active]);

  function handleToggle(id: LayerId) {
    setActive((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div style={{ backgroundColor: BG }}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-white"
        style={{ backgroundColor: INK }}
      >
        Skip to main content
      </a>

      <Header />

      <main id="main">
        <Hero />
        <ProductPreview />
        <SieveSection active={active} onToggle={handleToggle} result={result} />
        <SocialProof />
        <ClosingCta result={result} />
      </main>

      <Footer />
    </div>
  );
}
