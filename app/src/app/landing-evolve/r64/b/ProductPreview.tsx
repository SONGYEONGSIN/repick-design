"use client";

import { useState } from "react";
import Image from "next/image";
import { Sparkles, BadgeCheck, ShieldCheck, Tag } from "lucide-react";
import { Reveal } from "./Reveal";

type Listing = {
  id: string;
  name: string;
  image: { src: string; alt: string };
  matchPercent: number;
  grade: string;
  retailPrice: number;
  resalePrice: number;
};

const LISTINGS: Listing[] = [
  {
    id: "sneakers",
    name: "Classic low-top sneakers, size 9",
    image: {
      src: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=80",
      alt: "A pair of classic white low-top sneakers on a plain background",
    },
    matchPercent: 96,
    grade: "A · Like New",
    retailPrice: 150,
    resalePrice: 79,
  },
  {
    id: "bag",
    name: "Leather crossbody bag",
    image: {
      src: "https://images.unsplash.com/photo-1560243563-062bfc001d68?auto=format&fit=crop&w=800&q=80",
      alt: "A leather crossbody bag and accessories laid out on the floor",
    },
    matchPercent: 93,
    grade: "A− · Light Wear",
    retailPrice: 340,
    resalePrice: 188,
  },
  {
    id: "boots",
    name: "Suede Chelsea boots, size 10",
    image: {
      src: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80",
      alt: "A pair of suede Chelsea boots standing side by side",
    },
    matchPercent: 89,
    grade: "B+ · Gently Worn",
    retailPrice: 210,
    resalePrice: 126,
  },
];

function discountPercent(retail: number, resale: number): number {
  return Math.round((1 - resale / retail) * 100);
}

type SortMode = "match" | "discount";

const SORTS: { id: SortMode; label: string }[] = [
  { id: "match", label: "Best match" },
  { id: "discount", label: "Biggest discount" },
];

function sortListings(mode: SortMode): Listing[] {
  const copy = [...LISTINGS];
  if (mode === "match") {
    return copy.sort((a, b) => b.matchPercent - a.matchPercent);
  }
  return copy.sort(
    (a, b) =>
      discountPercent(b.retailPrice, b.resalePrice) - discountPercent(a.retailPrice, a.resalePrice),
  );
}

/**
 * Badges render in their own row BELOW the photo frame (never absolutely
 * positioned over it, never top-left) — if a remote photo fails to load,
 * the browser's default alt-text layout has that whole area to itself and
 * nothing fights it for space.
 */
export function ProductPreview() {
  const [sort, setSort] = useState<SortMode>("match");
  const listings = sortListings(sort);

  return (
    <section id="listings" className="bg-[#0B0B0F] px-4 py-24 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#B6A6F0]">
            TODAY&apos;S MATCHES
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl lg:text-4xl">
            AI finds the match. Inspection sets the price.
          </h2>
          <p className="mt-3 max-w-[460px] text-[15px] leading-[1.6] text-[#C7C6D1]">
            Every card below carries the same four checks you just saw on the jacket —
            a match score, a photo-verified grade, a seller check and a price already
            adjusted for what repick found.
          </p>
        </Reveal>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Sort listings">
          {SORTS.map((s) => {
            const active = sort === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSort(s.id)}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#B6A6F0] ${
                  active
                    ? "border-[#6E56CF] bg-[#6E56CF] text-white"
                    : "border-white/15 bg-transparent text-[#C7C6D1] hover:border-white/30"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {listings.map((listing, i) => {
            const pct = discountPercent(listing.retailPrice, listing.resalePrice);
            const badges = [
              { key: "match", Icon: Sparkles, label: `${listing.matchPercent}% Match` },
              { key: "grade", Icon: BadgeCheck, label: listing.grade },
              { key: "verify", Icon: ShieldCheck, label: "Inspected by repick" },
              { key: "price", Icon: Tag, label: `${pct}% off retail` },
            ] as const;

            return (
              <Reveal key={listing.id} delay={i * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#13121a] p-3">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#17161d]">
                    <Image
                      src={listing.image.src}
                      alt={listing.image.alt}
                      fill
                      sizes="(min-width: 1024px) 360px, 100vw"
                      className="object-cover"
                    />
                  </div>

                  <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.02em] text-white">
                    {listing.name}
                  </h3>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="tabular-nums text-lg font-extrabold text-white">
                      ${listing.resalePrice}
                    </span>
                    <span className="tabular-nums text-[12px] text-[#A1A1AA] line-through">
                      ${listing.retailPrice}
                    </span>
                  </div>

                  {/* Badge row — below the photo, never overlaid on it. */}
                  <ul className="mt-3 grid grid-cols-2 gap-1.5">
                    {badges.map((b) => (
                      <li
                        key={b.key}
                        className="flex min-w-0 items-center gap-1.5 rounded-md bg-white/5 px-2 py-1.5 text-[11px] font-semibold leading-tight tracking-[0.04em] text-[#E7E6EC]"
                      >
                        <b.Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#B6A6F0]" />
                        <span className="truncate tabular-nums">{b.label}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
