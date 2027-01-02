"use client";

import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ShieldCheck, ChevronDown } from "lucide-react";
import { useState } from "react";
import { rankedSneakers, discountPercent, type Weights } from "./data";

/**
 * Section 2 — the current top three, by the SAME weights the hero's sliders set. Badges sit in
 * a row below the photo (never over it), so a failed remote image's default alt text never
 * collides with a badge. "Why this score" is this section's own interaction: it reveals the
 * three contribution numbers that sum to the headline score, not a decorative flourish.
 */
export function ProductPreview({ weights }: { weights: Weights }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const top3 = rankedSneakers(weights).slice(0, 3);

  return (
    <section className="bg-zinc-950 px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
          className="max-w-[34rem]"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7ccf00]">
            Your current top three
          </p>
          <h2 className="mt-2 text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-white">
            Ranked by the sliders you just set
          </h2>
          <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-zinc-400">
            Each card shows exactly how its fit score breaks down across the
            three things you weighted above.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {top3.map((r, i) => {
            const open = openId === r.sneaker.id;
            const s = r.sneaker;
            return (
              <motion.article
                key={s.id}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: reduceMotion ? 0 : i * 0.08 }}
                className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-800">
                  <Image
                    src={`${s.image}?auto=format&fit=crop&w=640&q=70`}
                    alt={s.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h3 className="text-[15px] font-bold tracking-[-0.01em] text-white">
                      {s.name}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-normal text-zinc-400">{s.blurb}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge>Fit {r.score}</Badge>
                    <Badge>Grade {s.grade}</Badge>
                    {s.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1b2400] px-2 py-0.5 text-[11px] font-medium text-[#7ccf00]">
                        <ShieldCheck aria-hidden="true" className="size-3" />
                        Verified seller
                      </span>
                    ) : null}
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-zinc-800 pt-3 text-[12.5px]">
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-400">Retail</dt>
                      <dd className="font-mono font-normal tabular-nums text-zinc-400 line-through">
                        ${s.retailPrice.toLocaleString("en-US")}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-400">On repick</dt>
                      <dd className="font-mono font-bold tabular-nums text-white">
                        ${s.price.toLocaleString("en-US")}
                      </dd>
                    </div>
                  </dl>
                  <p className="-mt-1 text-[12px] font-medium text-[#7ccf00]">
                    {discountPercent(s)}% below retail
                  </p>

                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : s.id)}
                    aria-expanded={open}
                    aria-controls={`breakdown-${s.id}`}
                    className="mt-auto flex items-center justify-between gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-left text-[12.5px] font-medium text-zinc-300 hover:border-[#7ccf00] hover:text-[#7ccf00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00]"
                  >
                    Why this score
                    <ChevronDown
                      aria-hidden="true"
                      className={"size-4 transition-transform " + (open ? "rotate-180" : "")}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.dl
                        id={`breakdown-${s.id}`}
                        initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? {} : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-2 rounded-lg bg-zinc-950 p-3 text-[12px] font-normal text-zinc-400"
                      >
                        <ContributionBar label="Price" value={r.contributions.price} />
                        <ContributionBar label="Condition" value={r.contributions.condition} />
                        <ContributionBar label="Delivery" value={r.contributions.speed} />
                      </motion.dl>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContributionBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <dt className="w-20 shrink-0 font-medium text-zinc-400">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="h-1.5 flex-1 min-w-0 overflow-hidden rounded-full bg-zinc-800"
        >
          <span
            className="block h-full rounded-full bg-[#7ccf00]"
            style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          />
        </span>
        <span className="font-mono w-7 shrink-0 text-right tabular-nums text-zinc-300">
          {value}
        </span>
      </dd>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
      {children}
    </span>
  );
}
