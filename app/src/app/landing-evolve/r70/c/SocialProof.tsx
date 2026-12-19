"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { EYEBROW, MUTED_TEXT, PROSE_WIDTH, STAT_LABEL } from "./tokens";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  avatarId: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I answered four questions expecting a generic list. Instead I got a Fujifilm body that matched my actual budget and it still beat the shop price by 30%.",
    name: "Marisol Vega",
    role: "Travel photographer, bought an X-T4",
    avatarId: "1472099645785-5658abf4ff4e",
  },
  {
    quote:
      "The grade on my Leica M6 was exactly what repick said it would be. No surprise brassing, no surprise anything. That's rarer than it should be in film gear.",
    name: "Theo Abara",
    role: "Street photographer, bought an M6",
    avatarId: "1500648767791-00dcc994a43e",
  },
  {
    quote:
      "Sold my old A6400 through repick's intake on the seller side — same four questions, just answered for what I was letting go of. Priced it in nine minutes.",
    name: "Priya Nandakumar",
    role: "Sold an A6400, bought an R6",
    avatarId: "1519244703995-f4e0f30006d5",
  },
];

const STATS: { value: string; label: string }[] = [
  { value: "14,200", label: "Camera bodies verified before listing" },
  { value: "0.6%", label: "Grading disputes upheld against repick" },
  { value: "31%", label: "Average discount against current retail" },
];

export function SocialProof() {
  return (
    <section aria-labelledby="proof-heading" className="border-t border-[#1C1C24] px-4 py-24 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <p className={`${EYEBROW} text-[#9A95FF]`}>Trades, not opinions</p>
        <h2 id="proof-heading" className="mt-2 max-w-[640px] text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
          People who answered the same four questions
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.32, delay: i * 0.05, ease: "easeOut" }}
              className="flex flex-col justify-between rounded-2xl border border-[#1C1C24] bg-[#15151B] p-6"
            >
              <blockquote className={`${PROSE_WIDTH} text-[15px] leading-[1.6] text-white`}>
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#1C1C24]">
                  <Image
                    src={`https://images.unsplash.com/photo-${t.avatarId}?q=80&w=120&auto=format&fit=crop&facepad=2.5`}
                    alt={`Portrait of ${t.name}`}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-white">{t.name}</p>
                  <p className={`truncate text-[12.5px] ${MUTED_TEXT}`}>{t.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-[#1C1C24] pt-10 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>{s.label}</dt>
              <dd className="mt-2 text-[34px] font-extrabold leading-none tracking-[-0.02em] text-white">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
