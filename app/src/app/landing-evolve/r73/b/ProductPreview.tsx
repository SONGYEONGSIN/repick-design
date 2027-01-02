import { Gauge, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import IconFrame from "./IconFrame";
import Reveal from "./Reveal";
import { PREVIEW_LISTINGS, discountPercent } from "./data";

/**
 * Section 2 — the wider catalog. The two listings the drag panel below will interrogate are
 * cameras; these three are not, on purpose, so the grading pipeline doesn't read as camera-only.
 */
export default function ProductPreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="preview-heading">
      <Reveal className="max-w-[560px]">
        <h2 id="preview-heading" className="text-3xl font-extrabold tracking-[-0.02em] text-white lg:text-4xl">
          Three listings, graded before you ever see them.
        </h2>
        <p className="mt-4 text-base leading-[1.6] text-zinc-400 lg:text-[18px]">
          Every card below carries the same four checks, whether the listing is a $108 lamp or a
          $646 bike frame — condition grading, seller verification, and the specific reason our
          matching model surfaced it for a shopper like you.
        </p>
      </Reveal>

      <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PREVIEW_LISTINGS.map((item, i) => {
          const discount = discountPercent(item);
          return (
            <li key={item.id} className="min-w-0">
              <Reveal delay={i * 0.08} className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <IconFrame icon={item.icon} tone={item.tone} label={`${item.name} listing photo`} />

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="min-w-0 truncate text-base font-semibold text-white">{item.name}</h3>
                  <span className="shrink-0 text-xs uppercase tracking-[0.16em] text-zinc-400">{item.category}</span>
                </div>

                <p className="mt-1 tabular-nums text-sm text-zinc-400">
                  <span className="line-through">${item.originalPrice.toLocaleString("en-US")}</span>{" "}
                  <span className="font-semibold text-white">${item.resalePrice.toLocaleString("en-US")}</span>
                </p>

                {/* Badges sit in their own row below the image frame, never floating on top of it:
                    if the frame's glyph ever failed to render, there is no absolutely-positioned
                    label here for stray fallback text to collide with. */}
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`Proof signals for ${item.name}`}>
                  <li className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-2 py-1 text-[11px] font-semibold text-[#A78BFA]">
                    <TrendingDown aria-hidden className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{discount}% off</span>
                  </li>
                  <li className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-1 text-[11px] font-semibold text-zinc-300">
                    <Gauge aria-hidden className="h-3.5 w-3.5" />
                    {item.conditionGrade}
                  </li>
                  {item.verified ? (
                    <li className="inline-flex items-center gap-1 rounded-full bg-[#7C3AED] px-2 py-1 text-[11px] font-semibold text-white">
                      <ShieldCheck aria-hidden className="h-3.5 w-3.5" />
                      Seller verified
                    </li>
                  ) : null}
                  <li className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-1 text-[11px] font-semibold text-zinc-300">
                    <Sparkles aria-hidden className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{item.matchScore}%</span> match
                  </li>
                </ul>

                <ul className="mt-3 space-y-1 border-t border-white/10 pt-3" aria-label={`Why we matched ${item.name}`}>
                  {item.matchTags.map((tag) => (
                    <li key={tag} className="text-xs leading-[1.5] text-zinc-400">
                      &middot; {tag}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
