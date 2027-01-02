"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { COLOR } from "./theme";

type Testimonial = { quote: string; name: string; role: string };

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I required a verified seller and no visible wear before I even opened the listing. Seeing which days actually cleared both made the price feel earned, not guessed.",
    name: "Dana R.",
    role: "Frequent reseller buyer",
  },
  {
    quote:
      "The grade on my headphones matched what showed up in the box. Nothing about the condition surprised me after they arrived.",
    name: "Marcus T.",
    role: "First-time buyer",
  },
  {
    quote:
      "As a seller, the same rule applies to my own listings. I know exactly which day's photos need a retake before a buyer's filters would reject them.",
    name: "Priya K.",
    role: "Verified seller",
  },
];

export function SocialProof() {
  return (
    <section
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      style={{ backgroundColor: COLOR.surface, borderTop: `1px solid ${COLOR.border}`, borderBottom: `1px solid ${COLOR.border}` }}
      aria-labelledby="proof-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          WORD FROM BUYERS
        </p>
        <h2 id="proof-heading" className="mt-2 text-2xl font-extrabold lg:text-3xl" style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}>
          Buyers who checked the history
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              className="min-w-0 rounded-2xl p-4"
              style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <Quote aria-hidden="true" size={18} style={{ color: COLOR.accentBright }} />
              <blockquote className="mt-2 text-[13px] leading-relaxed" style={{ color: COLOR.fgSoft }}>
                {t.quote}
              </blockquote>
              <figcaption className="mt-3 text-[12px]" style={{ color: COLOR.muted }}>
                <span className="font-semibold" style={{ color: COLOR.fg }}>
                  {t.name}
                </span>{" "}
                · {t.role}
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
