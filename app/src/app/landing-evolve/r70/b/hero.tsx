"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShieldCheck, Truck, Package, MapPin } from "lucide-react";
import { HubDiagram } from "./hub-diagram";
import { HUBS, PRODUCTS, hubListing, formatUsd, type Hub } from "./data";
import { ACCENT, EYEBROW, FOCUS_RING, INK, MUTED_TEXT_ON_TINT, ON_ACCENT_TEXT, PROSE_WIDTH_HERO, SURFACE_TEAL } from "./tokens";

interface HeroProps {
  selectedHub: Hub;
  onSelectHub: (id: string) => void;
}

// Product + proof live INSIDE this component's own return, in the same 12-col grid as the
// headline — not a separate component rendered below it. At `<lg` the grid collapses to one
// column and this order (headline block, then device + proof card) is the literal JSX order,
// so the stacked mobile layout is this same markup, not a different composition.
export function Hero({ selectedHub, onSelectHub }: HeroProps) {
  const reduce = useReducedMotion();
  const proofProduct = PRODUCTS[0];
  const listing = hubListing(selectedHub, proofProduct);

  return (
    <section className="relative overflow-hidden bg-white px-4 pb-14 pt-3 sm:px-8 sm:pb-20 sm:pt-24 lg:px-14 lg:pb-28 lg:pt-28">
      {/* Mobile-only compaction below (base classes, each restored at `sm:`) so the whole proof
          card — diagram, thumbnail, badges and stat grid — fits above the fold at 390px without
          scrolling, per the hero's "product + proof visible without scrolling" rule. Nothing at
          `sm:`/`lg:` changes from before this pass. */}
      <div className="mx-auto grid max-w-6xl gap-3 sm:gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <p className={`${EYEBROW}`} style={{ color: ACCENT }}>
            repick · verified furniture
          </p>

          <h1
            className="mt-2 text-[clamp(1.5rem,1rem+2.3vw,2.1rem)] sm:mt-4 sm:text-[clamp(2rem,1.1rem+4.2vw,3.1rem)] lg:text-[clamp(2.6rem,0.6rem+3.4vw,4.2rem)]"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              // 600, not 800: the declared @font-face for this display face only ships weight
              // axis 300-700 (see globals.css), so a request for 800 would silently clamp to a
              // rendered 700 — a 4th distinct rendered weight next to this route's 400/600/800
              // Pretendard trio. 600 sits inside the declared range and renders exactly as
              // requested, so the whole page still measures exactly 3 weights.
              fontWeight: 600,
              letterSpacing: "-0.02em",
              lineHeight: 1.04,
              color: INK,
            }}
          >
            Every piece has already been through a hub before it reaches you.
          </h1>

          <p className={`mt-2 sm:mt-5 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_WIDTH_HERO}`}>
            Pick one of the inspection hubs on the right. Shipping time, stock on hand, and your
            local pickup discount all move with it.
          </p>

          <div className="mt-2 sm:mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#product-grid"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
            >
              Browse today&apos;s graded pieces
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-xs font-normal text-zinc-500">
              Condition grade and intake notes ship with every listing.
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          {/* The one tinted surface on this route — see tokens.ts — so its secondary text below
              steps up from zinc-500 to zinc-600 per the surface-tone-conditional contrast floor. */}
          <div
            className="rounded-2xl border border-zinc-200 p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6"
            style={{ backgroundColor: SURFACE_TEAL }}
          >
            <HubDiagram hubs={HUBS} selectedId={selectedHub.id} onSelect={onSelectHub} compact />

            <div className="mt-1 border-t border-zinc-100 pt-1 sm:mt-6 sm:pt-5">
              <div className="flex items-start gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-100 sm:h-20 sm:w-20">
                  <Image
                    src={`https://images.unsplash.com/photo-${proofProduct.image.id}?w=200&h=200&fit=crop&q=80`}
                    alt={proofProduct.image.alt}
                    fill
                    sizes="80px"
                    preload
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold" style={{ color: INK }}>
                    {proofProduct.name}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                      Grade {proofProduct.conditionGrade}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                      <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" style={{ color: ACCENT }} />
                      {proofProduct.verification}
                    </span>
                  </div>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.dl
                  key={selectedHub.id}
                  initial={reduce ? undefined : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="mt-2 grid grid-cols-2 gap-1 sm:mt-4 sm:gap-3"
                >
                  <Stat icon={<Truck className="h-3.5 w-3.5" aria-hidden="true" style={{ color: ACCENT }} />} label="Shipping estimate" value={`${listing.shippingDays} day${listing.shippingDays === 1 ? "" : "s"}`} />
                  <Stat icon={<Package className="h-3.5 w-3.5" aria-hidden="true" style={{ color: ACCENT }} />} label="Verified in stock" value={`${listing.stockAtHub} units`} />
                  <Stat icon={<MapPin className="h-3.5 w-3.5" aria-hidden="true" style={{ color: ACCENT }} />} label="Distance to hub" value={`${listing.distanceMiles} mi`} />
                  <Stat
                    icon={<ArrowRight className="h-3.5 w-3.5 -rotate-45" aria-hidden="true" style={{ color: ACCENT }} />}
                    label="Local pickup saves"
                    value={`${formatUsd(listing.pickupSavings)} (${listing.localPickupDiscountPct}%)`}
                    emphasize
                  />
                </motion.dl>
              </AnimatePresence>
              <p className={`hidden text-[11px] font-normal sm:mt-3 sm:block ${MUTED_TEXT_ON_TINT}`}>
                {selectedHub.name} — {selectedHub.tag.toLowerCase()}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, label, value, emphasize }: { icon: ReactNode; label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="rounded-lg bg-white/70 px-1.5 py-0.5 sm:px-3 sm:py-2.5">
      {/* Icon lives inside `dt` itself — no wrapper div between this outer div and `dt`/`dd`,
          so they stay valid, direct `dl` descendants. `dd` aligns under the label text via
          `pl-[22px]` (icon width 14px + 8px gap) instead of a shared flex wrapper. */}
      <dt className={`flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] ${MUTED_TEXT_ON_TINT}`}>
        {icon}
        <span>{label}</span>
      </dt>
      <dd className="mt-1 pl-[22px] text-[15px] font-extrabold" style={{ color: emphasize ? ACCENT : INK }}>
        {value}
      </dd>
    </div>
  );
}
