"use client";

import { useState } from "react";
import { Armchair, BadgeCheck, Camera, ChevronDown, Laptop, ShieldCheck } from "lucide-react";
import { PREVIEW_ITEMS, type PreviewItem } from "./data";

const ICONS = {
  laptop: Laptop,
  camera: Camera,
  bike: Armchair,
} as const;

function PreviewCard({ item }: { item: PreviewItem }) {
  const [open, setOpen] = useState(false);
  const Icon = ICONS[item.iconKey];
  const panelId = `reasoning-${item.id}`;

  return (
    <li className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03]">
      {/* Fixed-aspect icon frame stands in for a product photo without any network dependency —
          a generic category glyph rather than a photo avoids both remote-host risk and the
          badge-over-photo collision the brief flags for failed image loads. */}
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-t-2xl border-b border-white/10 bg-zinc-900">
        <Icon className="h-10 w-10 text-amber-400" strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate text-sm font-semibold text-white">{item.name}</h3>
          <span className="shrink-0 rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
            {item.matchPct}% match
          </span>
        </div>
        <p className="mt-1 text-xs text-zinc-400">{item.specLine}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Badges sit in their own row below the image frame, never absolute-positioned over it. */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-zinc-400">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            Grade {item.grade}
          </span>
          {item.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5">
              <BadgeCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              Verified seller
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline gap-2 border-t border-white/10 pt-4">
          <span className="text-lg font-extrabold tabular-nums text-white">${item.price}</span>
          <span className="text-xs tabular-nums text-zinc-400 line-through">${item.newPrice}</span>
          <span className="text-xs font-semibold tabular-nums text-amber-400">
            {item.discountPct}% off new
          </span>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="mt-4 flex min-h-[24px] w-full items-center justify-between gap-2 rounded-lg text-left text-xs font-semibold text-zinc-400 outline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          Why this match
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        <p id={panelId} hidden={!open} className="mt-2 text-xs leading-[1.6] text-zinc-400">
          {item.reasoning}
        </p>
      </div>
    </li>
  );
}

export default function ProductPreview() {
  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="hidden select-none text-[4rem] font-normal leading-none text-zinc-400 sm:block sm:text-[5rem]"
          >
            01
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Product preview
            </p>
            <h2 className="mt-2 max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-white lg:text-3xl">
              Every card shows its work.
            </h2>
            <p className="mt-3 max-w-[493px] text-base leading-[1.6] text-zinc-400">
              Match reasoning, condition grade, and seller verification sit next to the price, not
              hidden behind it — so a discount always comes with a reason attached.
            </p>
          </div>
        </div>

        <ul role="list" className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PREVIEW_ITEMS.map((item) => (
            <PreviewCard key={item.id} item={item} />
          ))}
        </ul>
      </div>
    </section>
  );
}
