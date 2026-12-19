"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ShieldCheck, Truck, Package, MapPin } from "lucide-react";
import { PRODUCTS, hubListing, formatUsd, type Hub, type Product } from "./data";
import { ACCENT, FOCUS_RING, INK, MUTED_TEXT, ON_ACCENT_TEXT } from "./tokens";

interface ProductGridProps {
  selectedHub: Hub;
}

type SortKey = "ship" | "savings";

export function ProductGrid({ selectedHub }: ProductGridProps) {
  const [sortKey, setSortKey] = useState<SortKey>("ship");

  const ordered = useMemo(() => {
    const withListing = PRODUCTS.map((p) => ({ product: p, listing: hubListing(selectedHub, p) }));
    const copy = [...withListing];
    if (sortKey === "ship") {
      copy.sort((a, b) => a.listing.shippingDays - b.listing.shippingDays);
    } else {
      copy.sort((a, b) => b.listing.pickupSavings - a.listing.pickupSavings);
    }
    return copy;
  }, [selectedHub, sortKey]);

  return (
    <section id="product-grid" className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: ACCENT }}>
              Ready at {selectedHub.name}
            </p>
            <h2 className="mt-2 text-[28px] font-extrabold leading-tight sm:text-[34px]" style={{ color: INK }}>
              Four pieces, graded before you ever see them
            </h2>
          </div>

          <div
            role="group"
            aria-label="Sort the pieces below"
            className="flex shrink-0 rounded-full border border-zinc-200 p-1"
          >
            <SortButton active={sortKey === "ship"} onClick={() => setSortKey("ship")}>
              Fastest ship
            </SortButton>
            <SortButton active={sortKey === "savings"} onClick={() => setSortKey("savings")}>
              Biggest local saving
            </SortButton>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {ordered.map(({ product, listing }) => (
              <ProductCard key={product.id} product={product} listing={listing} hubName={selectedHub.name} />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}

function SortButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${FOCUS_RING} rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors`}
      style={{
        backgroundColor: active ? ACCENT : "transparent",
        color: active ? ON_ACCENT_TEXT : "#52525B",
      }}
    >
      {children}
    </button>
  );
}

function ProductCard({
  product,
  listing,
  hubName,
}: {
  product: Product;
  listing: ReturnType<typeof hubListing>;
  hubName: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const reduce = useReducedMotion();

  return (
    <motion.li
      layout={!reduce}
      className="flex flex-col rounded-2xl border border-zinc-200 bg-white"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-100">
        <Image
          src={`https://images.unsplash.com/photo-${product.image.id}?w=480&h=360&fit=crop&q=80`}
          alt={product.image.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${MUTED_TEXT}`}>{product.category}</p>
        <h3 className="mt-1 text-[15px] font-extrabold leading-snug" style={{ color: INK }}>
          {product.name}
        </h3>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
            Grade {product.conditionGrade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
            <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" style={{ color: ACCENT }} />
            Verified
          </span>
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
            {listing.retailDiscountPct}% off retail
          </span>
        </div>

        <dl className="mt-3.5 grid grid-cols-2 gap-x-2 gap-y-2 border-t border-zinc-100 pt-3.5">
          <MiniStat icon={<Truck className="h-3 w-3" aria-hidden="true" />} label="Ship" value={`${listing.shippingDays}d`} />
          <MiniStat icon={<Package className="h-3 w-3" aria-hidden="true" />} label="In stock" value={`${listing.stockAtHub}`} />
          <MiniStat icon={<MapPin className="h-3 w-3" aria-hidden="true" />} label="Distance" value={`${listing.distanceMiles}mi`} />
          <MiniStat
            icon={<span className="h-3 w-3 text-[10px] font-extrabold leading-none" style={{ color: ACCENT }}>%</span>}
            label="Pickup saves"
            value={formatUsd(listing.pickupSavings)}
            emphasize
          />
        </dl>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((v) => !v)}
          className={`${FOCUS_RING} mt-3.5 flex items-center justify-between rounded-lg px-1 py-1.5 text-left text-[12px] font-semibold`}
          style={{ color: ACCENT }}
        >
          Why this matched
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        <div id={panelId} hidden={!expanded} className="pb-0.5">
          <ul className="space-y-1 pl-1">
            {product.matchTags.map((tag) => (
              <li key={tag} className="text-[12px] font-normal leading-[1.5] text-zinc-600">
                — {tag}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-auto pt-3.5 text-[11px] font-normal text-zinc-500">
          Picked up at {hubName}, not shipped.
        </p>
      </div>
    </motion.li>
  );
}

function MiniStat({ icon, label, value, emphasize }: { icon: ReactNode; label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="leading-tight">
      {/* Icon lives inside `dt` itself — no wrapper div between this outer div and `dt`/`dd`.
          `dd` aligns under the label text via `pl-[26px]` (icon box 20px + 6px gap). */}
      <dt className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-zinc-50 text-zinc-500">{icon}</span>
        <span>{label}</span>
      </dt>
      <dd className="pl-[26px] text-[12px] font-extrabold" style={{ color: emphasize ? ACCENT : INK }}>
        {value}
      </dd>
    </div>
  );
}
