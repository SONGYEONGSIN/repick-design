"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Quote } from "lucide-react";
import { faqs, testimonials, unsplashUrl } from "./data";
import { CAPTION, EYEBROW, FOLIO, RING } from "./styles";

export default function SocialProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="proof" className="mx-auto max-w-[1180px] px-4 py-24 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between gap-6">
        <p className={EYEBROW}>Social proof</p>
        <p className={FOLIO}>04</p>
      </div>

      <h2 className="mt-3 font-[family-name:var(--font-display-wide)] text-[clamp(1.9rem,4.5vw,2.75rem)] font-extrabold tracking-[-0.02em] text-white">
        Buyers who dragged the handle first.
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {testimonials.map((t, index) => (
          <motion.figure
            key={t.name}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, delay: reduceMotion ? 0 : index * 0.08 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
          >
            <Quote className="h-5 w-5" style={{ color: "#FDA4AF" }} aria-hidden="true" />
            <blockquote className="mt-3 text-sm leading-[1.6] text-zinc-300">{t.quote}</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-full bg-zinc-800">
                <Image
                  src={unsplashUrl(t.avatar, 80)}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-zinc-400">{t.role}</p>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      <div className="mt-16">
        <p className={CAPTION}>Questions</p>
        <div className="mt-4 divide-y divide-white/10 border-t border-b border-white/10">
          {faqs.map((item) => (
            <details key={item.q} className="group py-4">
              <summary
                className={`${RING} flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-sm font-semibold text-white [&::-webkit-details-marker]:hidden`}
              >
                {item.q}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-sm leading-[1.6] text-zinc-400">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
