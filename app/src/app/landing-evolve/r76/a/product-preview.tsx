"use client";

import { Gauge, Percent, ShieldAlert, ShieldCheck } from "lucide-react";
import { LISTINGS, discountPct } from "./data";
import { ListingTile } from "./listing-tile";
import { Reveal } from "./reveal";

const WHY_IT_MATCHED: Record<string, string> = {
  frame: "Flagged for: frame size, dropout spacing, your parts bin",
  chair: "Flagged for: reupholstery budget, armrest height",
  keyboard: "Flagged for: layout, hot-swap sockets, your switch stash",
  ukulele: "Flagged for: tenor scale, spruce top, your tuning habit",
  kettle: "Flagged for: stovetop size, gasket type",
  lamp: "Flagged for: reach, socket type, your desk clamp",
};

export function ProductPreview() {
  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="preview-heading">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#B0A4F2] uppercase">
            Behind every card
          </p>
          <h2
            id="preview-heading"
            className="mt-4 max-w-[36rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.02em] text-white"
          >
            The board above is reading from the same six records shown here.
          </h2>
          <p className="mt-4 max-w-[28rem] text-base leading-[1.6] text-[#D4D4D8]">
            Nothing in the bins is a placeholder — each one carries the full intake
            record a buyer would see on the listing itself.
          </p>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {LISTINGS.map((item, i) => {
            const Icon = item.icon;
            const off = discountPct(item);
            return (
              <li key={item.id} className="min-w-0">
                <Reveal
                  delay={i * 60}
                  className="rounded-[8px] border border-white/10 bg-[#16161C] p-4"
                >
                  <ListingTile icon={Icon} />

                  {/* Badges sit in their own row below the tile, never over it, so nothing can
                      collide with an image's fallback rendering. */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="tabular-nums inline-flex items-center gap-1 rounded-[3px] border border-white/15 px-1.5 py-0.5 text-[11px] text-[#D4D4D8]">
                      <Gauge className="size-3 text-[#B0A4F2]" aria-hidden />
                      {item.matchPct}% match
                    </span>
                    <span className="inline-flex items-center rounded-[3px] bg-[#6F4FE8] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      Grade {item.grade}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                      {item.verified ? (
                        <ShieldCheck className="size-3 text-[#B0A4F2]" aria-hidden />
                      ) : (
                        <ShieldAlert className="size-3 text-[#A1A1AA]" aria-hidden />
                      )}
                      {item.verified ? "Verified" : "Unverified"}
                    </span>
                    <span className="tabular-nums inline-flex items-center gap-1 rounded-[3px] border border-[#6F4FE8]/50 px-1.5 py-0.5 text-[11px] text-[#B0A4F2]">
                      <Percent className="size-3" aria-hidden />
                      {off}% off
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-white">{item.name}</h3>
                  <p className="text-sm text-[#A1A1AA]">{item.category}</p>
                  <p className="mt-2 text-xs leading-[1.6] text-[#A1A1AA]">{WHY_IT_MATCHED[item.id]}</p>

                  <p className="mt-3 flex items-baseline gap-2 border-t border-white/10 pt-3">
                    <span className="tabular-nums text-sm text-[#A1A1AA] line-through">
                      ${item.basePrice}
                    </span>
                    <span className="tabular-nums text-lg font-bold text-white">${item.salePrice}</span>
                  </p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
