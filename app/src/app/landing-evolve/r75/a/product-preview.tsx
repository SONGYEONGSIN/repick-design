"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { ImageFrame } from "./image-frame";
import { SAMPLE_ITEMS, payout } from "./data";

const MATCH_REASON: Record<string, string> = {
  sneaker: "Matches: running shoes, men's 10",
  camera: "Matches: 35mm, manual focus",
  watch: "Matches: field watch, steel",
  backpack: "Matches: 30L, laptop sleeve",
  jacket: "Matches: waxed cotton, size L",
};

export function ProductPreview() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="preview-heading">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-baseline gap-3">
          <span aria-hidden className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A78BFA]">
            02
          </span>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#A78BFA] uppercase">
            Already graded
          </p>
        </div>
        <h2
          id="preview-heading"
          className="mt-4 max-w-[36rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-0.02em] text-white"
        >
          Every one of these ran through the same five steps.
        </h2>
        <p className="mt-4 max-w-[30rem] text-base leading-[1.6] text-[#D4D4D8]">
          No listing goes live without its own version of the panel above —
          grade, deductions, and the number a buyer actually pays.
        </p>

        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduceMotion ? 0 : 0.06 } },
          }}
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SAMPLE_ITEMS.map((item) => {
            const final = payout(item);
            const pctOff = Math.round(((item.baseEstimate - final) / item.baseEstimate) * 100);
            return (
              <motion.li
                key={item.id}
                variants={{
                  hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: "easeOut" }}
                className="min-w-0 rounded-[8px] border border-white/10 bg-[#16161C] p-4 transition-transform motion-reduce:transition-none hover:-translate-y-1 hover:border-white/25"
              >
                <ImageFrame
                  photoId={item.photoId}
                  alt={item.alt}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  aspect="aspect-[4/3]"
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-[3px] bg-[#8B5CF6] px-2 py-0.5 text-xs font-semibold text-black">
                    Grade {item.grade}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#A1A1AA]">
                    <ShieldCheck className="size-3.5 text-[#A78BFA]" aria-hidden />
                    Verified by repick
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-white">{item.name}</h3>
                <p className="text-sm text-[#A1A1AA]">{item.kind}</p>
                <p className="mt-2 text-xs text-[#A1A1AA]">{MATCH_REASON[item.id]}</p>

                <p className="mt-3 flex items-baseline gap-2 border-t border-white/10 pt-3">
                  <span className="tabular-nums text-sm text-[#A1A1AA] line-through">
                    ${item.baseEstimate}
                  </span>
                  <span className="tabular-nums text-lg font-extrabold text-white">${final}</span>
                  <span className="tabular-nums text-xs text-[#A78BFA]">{pctOff}% off list</span>
                </p>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
