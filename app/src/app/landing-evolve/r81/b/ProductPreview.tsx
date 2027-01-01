"use client";

import { useState } from "react";
import Image from "next/image";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "./Reveal";
import { DISPLAY_FONT, FOCUS } from "./tokens";

interface SoldItem {
  id: string;
  name: string;
  conditionGrade: "A" | "B" | "C";
  conditionLabel: string;
  verifiedSeller: boolean;
  matchPercent: number;
  retail: number;
  soldFor: number;
  aiTag: string;
  photoId: string;
  imageAlt: string;
}

interface Lane {
  id: string;
  label: string;
  items: SoldItem[];
}

const LANES: Lane[] = [
  {
    id: "cameras",
    label: "Cameras",
    items: [
      {
        id: "r6",
        name: "Canon EOS R6 body",
        conditionGrade: "A",
        conditionLabel: "Excellent",
        verifiedSeller: true,
        matchPercent: 96,
        retail: 2499,
        soldFor: 1840,
        aiTag: "Low shutter count, no sensor dust at any aperture",
        photoId: "1502920917128-1aa500764cbd",
        imageAlt: "Mirrorless camera lens in close-up on a dark surface",
      },
      {
        id: "lens",
        name: "Sony 24-70mm GM lens",
        conditionGrade: "B",
        conditionLabel: "Good",
        verifiedSeller: true,
        matchPercent: 91,
        retail: 2199,
        soldFor: 1460,
        aiTag: "Light barrel wear, glass and coating clean",
        photoId: "1500051638674-ff071783fb02",
        imageAlt: "Camera lens resting on a flat surface, top view",
      },
      {
        id: "drone",
        name: "DJI Air 3 drone kit",
        conditionGrade: "C",
        conditionLabel: "Fair",
        verifiedSeller: false,
        matchPercent: 83,
        retail: 1099,
        soldFor: 610,
        aiTag: "Prop scuffs noted up front, flight-tested clean",
        photoId: "1473968512647-3e447244af8f",
        imageAlt: "Compact camera drone with folded arms on a table",
      },
    ],
  },
  {
    id: "audio",
    label: "Audio gear",
    items: [
      {
        id: "headphones",
        name: "Sony WH-1000XM5",
        conditionGrade: "A",
        conditionLabel: "Excellent",
        verifiedSeller: true,
        matchPercent: 95,
        retail: 399,
        soldFor: 260,
        aiTag: "Ear cushions unmarked, case and cable included",
        photoId: "1505740420928-5e560c06d30e",
        imageAlt: "Over-ear headphones resting on a neutral surface",
      },
      {
        id: "speaker",
        name: "Sonos Five speaker",
        conditionGrade: "B",
        conditionLabel: "Good",
        verifiedSeller: true,
        matchPercent: 89,
        retail: 549,
        soldFor: 340,
        aiTag: "Grille clean, small scuff on the base ring noted",
        photoId: "1545454675-3531b543be5d",
        imageAlt: "Cylindrical speaker standing on a wooden shelf",
      },
      {
        id: "turntable",
        name: "Audio-Technica AT-LP120",
        conditionGrade: "C",
        conditionLabel: "Fair",
        verifiedSeller: false,
        matchPercent: 80,
        retail: 299,
        soldFor: 150,
        aiTag: "Stylus due for replacement, flagged in listing",
        photoId: "1461784180009-21121b2f204c",
        imageAlt: "Vinyl turntable with tonearm raised",
      },
    ],
  },
];

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

function discountPct(item: SoldItem): number {
  return Math.round(((item.retail - item.soldFor) / item.retail) * 100);
}

function ItemCard({ item }: { item: SoldItem }) {
  const discount = discountPct(item);
  return (
    <div className="group flex h-full flex-col gap-3 rounded-3xl border border-white/10 bg-[#141419] p-4 transition-transform duration-200 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* Fixed aspect-ratio + background color reserved before the image
          loads — badges live in a row below, never overlaid on the photo. */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1C1C22]">
        <Image
          src={unsplash(item.photoId, 480)}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-bold text-[#F5F5F7]">{item.name}</p>
        <p className="text-[13px] leading-[1.5] text-[#A1A1AA]">{item.aiTag}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#84CC16] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#0B0B0F]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {item.matchPercent}% match
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
          <BadgeCheck className="h-3 w-3 text-[#84CC16]" aria-hidden="true" />
          Grade {item.conditionGrade} &middot; {item.conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
          <ShieldCheck className="h-3 w-3 text-[#84CC16]" aria-hidden="true" />
          {item.verifiedSeller ? "Verified seller" : "Unverified seller"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#F5F5F7]">
          &minus;{discount}% off retail
        </span>
      </div>
      <p className="text-[14px] font-bold tabular-nums text-[#F5F5F7]">
        <span className="font-semibold text-[#A1A1AA] line-through">${item.retail}</span>{" "}
        Sold for ${item.soldFor}
      </p>
    </div>
  );
}

export function ProductPreview() {
  const [laneId, setLaneId] = useState<string>(LANES[0].id);
  const lane = LANES.find((l) => l.id === laneId) ?? LANES[0];

  return (
    <section id="preview" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#84CC16]">
            Recently repicked
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            Every grade, still a real buyer.
          </h2>
        </Reveal>

        <div
          role="tablist"
          aria-label="Listing category"
          className="mt-8 inline-flex gap-1 rounded-full border border-white/10 bg-[#141419] p-1"
        >
          {LANES.map((l) => {
            const selected = l.id === laneId;
            return (
              <button
                key={l.id}
                type="button"
                role="tab"
                id={`lane-tab-${l.id}`}
                aria-selected={selected}
                aria-controls={`lane-panel-${l.id}`}
                onClick={() => setLaneId(l.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ease-out motion-reduce:transition-none ${FOCUS}`}
                style={
                  selected
                    ? { backgroundColor: "#84CC16", color: "#0B0B0F" }
                    : { color: "#A1A1AA" }
                }
              >
                {l.label}
              </button>
            );
          })}
        </div>

        <div
          id={`lane-panel-${lane.id}`}
          role="tabpanel"
          aria-labelledby={`lane-tab-${lane.id}`}
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {lane.items.map((item, i) => (
            <Reveal key={item.id} className="h-full min-w-0" delay={i * 0.08}>
              <ItemCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
