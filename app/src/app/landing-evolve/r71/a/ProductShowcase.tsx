"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { categories, discountPercent, gradeForScore, items, unsplashUrl } from "./data";
import type { Category } from "./data";
import { CAPTION, EYEBROW, FILTER_PILL, FILTER_PILL_ACTIVE, FILTER_PILL_IDLE, FOLIO } from "./styles";

type Filter = "All" | Category;
const filters: Filter[] = ["All", ...categories];

export default function ProductShowcase() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(
    () => (filter === "All" ? items : items.filter((item) => item.category === filter)),
    [filter],
  );

  // The live rollup recomputes from whichever subset the filter currently
  // shows — filtering here isn't cosmetic hide/show, the numbers above the
  // grid are derived from exactly the cards rendered below them.
  const avgGradeScore =
    visible.reduce((sum, item) => sum + item.repickScore, 0) / Math.max(visible.length, 1);
  const avgDiscount =
    visible.reduce((sum, item) => sum + discountPercent(item), 0) / Math.max(visible.length, 1);

  return (
    <section id="showcase" className="mx-auto max-w-[1180px] px-4 py-24 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className={EYEBROW}>Product preview</p>
          <h2 className="mt-3 font-[family-name:var(--font-display-wide)] text-[clamp(1.9rem,4.5vw,2.75rem)] font-extrabold tracking-[-0.02em] text-white">
            Inspected, graded, priced to match.
          </h2>
        </div>
        <p className={FOLIO}>02</p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {filters.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`${FILTER_PILL} ${active ? FILTER_PILL_ACTIVE : FILTER_PILL_IDLE}`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <p className={`${CAPTION} mt-5`}>
        Showing {visible.length} {visible.length === 1 ? "listing" : "listings"} · avg grade{" "}
        {gradeForScore(avgGradeScore)} · avg savings {avgDiscount.toFixed(0)}%
      </p>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, index) => {
          const discount = discountPercent(item);
          const grade = gradeForScore(item.repickScore);
          return (
            <motion.article
              key={item.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : (index % 3) * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-800">
                <Image
                  src={unsplashUrl(item.sellerPhoto, 480)}
                  alt={`${item.name}, listing photo`}
                  fill
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw"
                  className="object-cover"
                />
              </div>
              <p className={`${CAPTION} mt-4`}>{item.category}</p>
              <h3 className="mt-1 text-base font-semibold text-white">{item.name}</h3>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.matchTags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 px-2.5 py-1 text-[0.68rem] font-semibold text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: "#FDA4AF" }} aria-hidden="true" />
                  {item.matchPercent}% match
                </span>
                <span className="text-xs font-semibold text-white">Grade {grade}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Seller verified
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "#FDA4AF" }}>
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  −{discount.toFixed(0)}% vs listing
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
