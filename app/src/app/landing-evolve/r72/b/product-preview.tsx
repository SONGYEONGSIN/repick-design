"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { LISTINGS, discountPct, type Listing } from "./data";

const preview: Listing[] = [LISTINGS[1], LISTINGS[4], LISTINGS[5], LISTINGS[7]];

export default function ProductPreview() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-white px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.28em] text-indigo-600">
          Already screened
        </p>
        <h2
          className="mt-4 max-w-xl font-extrabold tracking-[-0.02em] text-zinc-950"
          style={{ fontFamily: "var(--font-display-wide)", fontSize: "clamp(1.9rem, 1.5rem + 2vw, 3rem)" }}
        >
          Four pairs our matcher already likes for you.
        </h2>
        <p className="mt-4 max-w-[492px] font-sans text-base font-normal text-zinc-600" style={{ lineHeight: 1.6 }}>
          Every card carries the same four checks you&rsquo;ll set below: a
          match score, a condition grade, a verification badge, and the
          discount against retail.
        </p>

        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {preview.map((listing) => {
            const open = openId === listing.id;
            return (
              <li key={listing.id} className="min-w-0">
                <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-3">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-100">
                    <Image
                      src={listing.image}
                      alt={`${listing.name}, size ${listing.size}`}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 22vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 font-sans text-[11px] font-bold text-indigo-700 tabular-nums">
                      {listing.matchPct}% match
                    </span>
                    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 font-sans text-[11px] font-bold text-zinc-800">
                      Grade {listing.conditionGrade}
                    </span>
                    {listing.verified && (
                      <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 font-sans text-[11px] font-bold text-zinc-800">
                        Verified
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-full bg-zinc-900 px-2.5 py-1 font-sans text-[11px] font-bold text-white tabular-nums">
                      &minus;{discountPct(listing)}%
                    </span>
                  </div>

                  <p className="mt-3 min-w-0 truncate font-sans text-sm font-bold text-zinc-950">
                    {listing.name}
                  </p>
                  <p className="font-sans text-xs font-normal text-zinc-600">
                    {listing.size} &middot;{" "}
                    <span className="tabular-nums">${listing.price}</span>{" "}
                    <span className="text-zinc-500 line-through tabular-nums">${listing.originalPrice}</span>
                  </p>

                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : listing.id)}
                    className="mt-3 inline-flex items-center gap-1.5 self-start font-sans text-xs font-bold text-indigo-600 hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    View match logic
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                    >
                      &darr;
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.p
                        key="reason"
                        initial={reduceMotion ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduceMotion ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                        className="mt-2 overflow-hidden font-sans text-xs font-normal text-zinc-600"
                        style={{ lineHeight: 1.6 }}
                      >
                        {listing.matchReason}.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
