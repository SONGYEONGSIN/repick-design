"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Quiz, QUESTIONS } from "./Quiz";
import { ListingCard } from "./ListingCard";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { ANSWERED_STEP_COUNT, TOTAL_LISTINGS, summarize, type Answers } from "./data";
import {
  ACCENT_FILL,
  ACCENT_TEXT,
  DISPLAY_FONT,
  EYEBROW,
  FOCUS_RING,
  GHOST_TEXT,
  MUTED_TEXT,
  ON_ACCENT_FILL_TEXT,
  SUBHEAD_WIDTH,
} from "./tokens";

type StepKey = keyof Answers;

export default function Client() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);

  // Pure recomputation over the fixed pool, re-run on every render -- no stored "result", so an
  // edited answer at step 2 changes what step 4's number, the preview grid, the value cards and
  // the closing section all show, in that same render.
  const summary = summarize(answers);
  const answeredCount = ANSWERED_STEP_COUNT(answers);

  function handleAnswer(key: StepKey, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    const idx = QUESTIONS.findIndex((q) => q.key === key);
    setStep(idx + 1);
  }

  function handleJumpTo(i: number) {
    setStep(i);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-[#0B0B0F] text-white">
        {/* ------------------------------------------------------------ HERO -- headline, subhead,
            one CTA, the four-step intake, and its live narrowing panel all return from this single
            section, in the same grid. The panel is never a later section that only appears once
            every question is answered: it renders beside the active question from the very first
            paint, when zero questions are answered and all 8 bodies qualify. */}
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden px-4 pb-16 pt-24 sm:px-6 sm:pt-28 lg:px-10 lg:pb-24 lg:pt-32"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-8 -top-4 z-0 select-none text-[150px] font-extrabold leading-none tracking-[-0.03em] sm:text-[210px] lg:-right-6 lg:-top-10 lg:text-[250px] ${GHOST_TEXT}`}
          >
            08
          </span>

          <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
              <p className={`${EYEBROW} text-[#9A95FF]`}>repick · camera intake</p>
              <h1
                id="hero-heading"
                style={{ fontFamily: DISPLAY_FONT }}
                className="text-[clamp(2.1rem,8vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-white lg:text-[clamp(2.5rem,3.4vw,3.6rem)] lg:leading-[1.05]"
              >
                Eight cameras. Four questions. One left standing.
              </h1>
              <p className={`${SUBHEAD_WIDTH} text-[15.5px] leading-[1.6] text-[#A1A1AA] sm:text-[16.5px]`}>
                repick&rsquo;s intake narrows a fixed pool of verified bodies as you answer —
                price, condition and shutter history, checked before anything ships.
              </p>
              <div>
                <a
                  href="#catalog"
                  className={`${FOCUS_RING} ${ACCENT_FILL} ${ON_ACCENT_FILL_TEXT} inline-block rounded-full px-6 py-3 text-[14.5px] font-semibold`}
                >
                  See what&rsquo;s still in range
                </a>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
              <Quiz answers={answers} step={step} onAnswer={handleAnswer} onJumpTo={handleJumpTo} />

              {/* Live narrowing panel -- the product + proof the canonical skeleton requires
                  inside the Hero itself, updating on every answer, announced to screen readers via
                  aria-live so the "narrowing" is felt without JS-dependent visual cues alone. */}
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-[#1C1C24] bg-[#15151B] p-5 sm:p-6"
              >
                <span className="sr-only">
                  {summary.count} of {TOTAL_LISTINGS} bodies still in range
                  {summary.avgDiscount === null ? "" : `, averaging ${summary.avgDiscount}% off retail`}.
                  {summary.topMatch ? ` Top match: ${summary.topMatch.name}.` : " No body clears every answer yet."}
                </span>
                <div aria-hidden="true" className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className={`${EYEBROW} ${MUTED_TEXT}`}>Still in range</p>
                    <p className="mt-1.5 text-[34px] font-extrabold leading-none tracking-[-0.02em] text-white">
                      {summary.count}
                      <span className={`ml-1 text-[16px] font-semibold ${MUTED_TEXT}`}>/ {TOTAL_LISTINGS}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`${EYEBROW} ${MUTED_TEXT}`}>Avg. discount</p>
                    <p className={`mt-1.5 text-[22px] font-extrabold leading-none ${ACCENT_TEXT}`}>
                      {summary.avgDiscount === null ? "—" : `${summary.avgDiscount}%`}
                    </p>
                  </div>
                </div>

                <div aria-hidden="true" className="mt-4 border-t border-[#1C1C24] pt-4">
                  {summary.topMatch ? (
                    <ListingCard listing={summary.topMatch} inRange compact />
                  ) : (
                    <p className={`text-[13px] ${MUTED_TEXT}`}>
                      No body clears every answer yet — jump back to a step above and loosen one.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ProductPreview summary={summary} />
        <ValueSection summary={summary} answeredCount={answeredCount} />
        <SocialProof />
        <ClosingCTA summary={summary} answers={answers} answeredCount={answeredCount} />
      </main>
    </MotionConfig>
  );
}
