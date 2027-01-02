"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Mail } from "lucide-react";
import { catalogStats, featured, gradeForScore, lerp } from "./data";
import { CAPTION, EYEBROW, PRIMARY_BUTTON, PROSE_MEASURE, STAT_TRACK, TEXT_INPUT } from "./styles";

type ClosingCtaProps = {
  heroDepth: number;
  inspectionIncluded: boolean;
};

export default function ClosingCta({ heroDepth, inspectionIncluded }: ClosingCtaProps) {
  const reduceMotion = useReducedMotion();
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Both manipulations earlier on the page reappear here instead of being
  // abandoned after their own section — the hero's drag position still drives
  // this grade/price pair, and the Value toggle still drives this savings figure.
  const score = lerp(featured.sellerScore, featured.repickScore, heroDepth / 100);
  const price = lerp(featured.listingPrice, featured.verifiedPrice, heroDepth / 100);
  const grade = gradeForScore(score);
  const stats = catalogStats(inspectionIncluded);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.includes("@") || email.trim().length < 3) {
      setError("Enter a valid email address.");
      setSubmitted(false);
      return;
    }
    setError(null);
    setSubmitted(true);
  }

  return (
    <section id="start" className="border-t border-white/10">
      <div className="mx-auto max-w-[1180px] px-4 py-24 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center"
        >
          <div>
            <p className={EYEBROW}>Get started</p>
            <h2 className="mt-3 font-[family-name:var(--font-display-wide)] text-[clamp(2rem,4.8vw,3.25rem)] font-extrabold tracking-[-0.02em] text-white">
              Your Meridian II, right now.
            </h2>
            <p className={`mt-4 text-base leading-[1.6] text-zinc-400 ${PROSE_MEASURE}`}>
              At the inspection depth you left the hero handle on, this unit
              reads grade {grade} at ${Math.round(price).toLocaleString("en-US")}.
              {inspectionIncluded
                ? ` With inspection included, today's catalog certifies an average saving of ${stats.avgDiscount.toFixed(0)}% against the original asking price.`
                : " Flip the Value toggle back on above to see what inspection actually saves buyers."}
            </p>

            <div className="mt-6 flex flex-wrap gap-6">
              <div>
                <p className={CAPTION}>Your grade</p>
                <p className="mt-1 text-2xl font-extrabold text-white">{grade}</p>
              </div>
              <div>
                <p className={CAPTION}>Your price</p>
                <p className={`${STAT_TRACK} mt-1 text-2xl font-extrabold text-white`}>
                  ${Math.round(price).toLocaleString("en-US")}
                </p>
              </div>
              <div>
                <p className={CAPTION}>Catalog avg. saving</p>
                <p className={`${STAT_TRACK} mt-1 text-2xl font-extrabold`} style={{ color: "#FDA4AF" }}>
                  {stats.avgDiscount.toFixed(0)}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            {submitted ? (
              <div className="flex items-start gap-3" role="status">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "#FDA4AF" }} aria-hidden="true" />
                <p className="text-sm leading-[1.6] text-zinc-300">
                  You&apos;re on the list — we&apos;ll email the next Meridian II that
                  clears inspection at grade {grade} or better.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor={inputId} className="text-sm font-semibold text-white">
                  Email address
                </label>
                <p className="mt-1 text-xs text-zinc-400">
                  Get notified when a unit like this one clears inspection.
                </p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    id={inputId}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    className={TEXT_INPUT}
                  />
                  <button type="submit" className={`${PRIMARY_BUTTON} shrink-0`}>
                    Notify me
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {error && (
                  <p id={`${inputId}-error`} className="mt-2 text-xs font-semibold text-[#FDA4AF]">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
