"use client";

import Image from "next/image";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "./Reveal";
import { DISPLAY_FONT } from "./tokens";

interface SoldBike {
  id: string;
  name: string;
  conditionGrade: "A" | "B" | "C";
  conditionLabel: string;
  verifiedSeller: boolean;
  matchPercent: number;
  originalEstimate: number;
  soldFor: number;
  aiTag: string;
  photoId: string;
  imageAlt: string;
}

const SOLD_BIKES: SoldBike[] = [
  {
    id: "hybrid",
    name: "Trek FX 2 Hybrid",
    conditionGrade: "B",
    conditionLabel: "Good",
    verifiedSeller: true,
    matchPercent: 94,
    originalEstimate: 340,
    soldFor: 255,
    aiTag: "Chain and cassette replaced last season",
    photoId: "1485965120184-e220f721d03e",
    imageAlt: "Hybrid bicycle leaning against a plain wall",
  },
  {
    id: "road",
    name: "Cannondale CAAD13",
    conditionGrade: "A",
    conditionLabel: "Excellent",
    verifiedSeller: true,
    matchPercent: 98,
    originalEstimate: 340,
    soldFor: 340,
    aiTag: "Original paint, no frame damage",
    photoId: "1517649763962-0c623066013b",
    imageAlt: "Close-up of a road bicycle front wheel and fork",
  },
  {
    id: "commuter",
    name: "Specialized Sirrus",
    conditionGrade: "C",
    conditionLabel: "Fair",
    verifiedSeller: false,
    matchPercent: 85,
    originalEstimate: 340,
    soldFor: 160,
    aiTag: "Needs new brake pads, noted up front",
    photoId: "1507035895480-2b3156c31fc8",
    imageAlt: "Vintage-style commuter bicycle parked on a street",
  },
];

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

/** Every discount percentage on this card is computed here, from the same
 * two numbers printed beside it — never a separately hand-typed figure. */
function discountPct(bike: SoldBike): number {
  return Math.round(((bike.originalEstimate - bike.soldFor) / bike.originalEstimate) * 100);
}

function BikeCard({ bike }: { bike: SoldBike }) {
  const discount = discountPct(bike);
  return (
    <div className="group flex h-full flex-col gap-3 rounded-3xl border border-white/10 bg-[#141419] p-4 transition-transform duration-200 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* Fixed aspect-ratio + background color reserved before the image
          loads — badges live in a row below, never overlaid on the photo. */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1C1C22]">
        <Image
          src={unsplash(bike.photoId, 480)}
          alt={bike.imageAlt}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-bold text-[#F5F5F7]">{bike.name}</p>
        <p className="text-[13px] leading-[1.5] text-[#A1A1AA]">{bike.aiTag}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E] px-2 py-0.5 text-[11px] font-semibold text-[#0B0B0F]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {bike.matchPercent}% match
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
          <BadgeCheck className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
          Grade {bike.conditionGrade} &middot; {bike.conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
          <ShieldCheck className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
          {bike.verifiedSeller ? "Verified seller" : "Unverified seller"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#F5F5F7]">
          &minus;{discount}% off estimate
        </span>
      </div>
      <p className="text-[14px] font-bold tabular-nums text-[#F5F5F7]">
        Sold for ${bike.soldFor}
      </p>
    </div>
  );
}

export function ProductPreview() {
  return (
    <section id="preview" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#22C55E]">
            Recently repicked
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            Three bikes, three grades, three real payouts.
          </h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SOLD_BIKES.map((bike, i) => (
            <Reveal key={bike.id} className="h-full" delay={i * 0.08}>
              <BikeCard bike={bike} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
