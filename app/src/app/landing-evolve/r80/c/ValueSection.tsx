"use client";

import { Reveal } from "./Reveal";
import { echoSentence, type Aggregate } from "./data";
import { ACCENT_TINT, BORDER, MUTED, PROSE_MD } from "./tokens";

export function ValueSection({ aggregate }: { aggregate: Aggregate }) {
  const { count, total, averageGrade, totalPayout } = aggregate;
  const listingWord = count === 1 ? "listing" : "listings";

  const verifiedCopy =
    count === 0
      ? "Sellers never see a mystery score, and neither do you. Tap a listing above and this page will say exactly what moved its grade."
      : `${count} of ${total} listings above are verified now, each graded by the same pipeline a real intake photo runs through.`;

  const gradeCopy =
    averageGrade === null
      ? "Verify at least one listing above to see an average — it's a plain mean of the grade points behind each card, nothing hidden."
      : `Averaging ${averageGrade.toFixed(2)} out of 4.0 across the ${count} ${listingWord} you've opened so far.`;

  const payoutCopy =
    count === 0
      ? "Every payout below is the same number a buyer would see on a live listing — reveal a card above and watch this total start counting."
      : `$${totalPayout.toLocaleString("en-US")} is what you'd walk away with if you sold all ${count} revealed ${listingWord} today.`;

  return (
    <section id="value" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TINT, letterSpacing: "0.28em" }}>
            Why sellers trust the number
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            Nothing on this page is a placeholder.
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          <Reveal>
            <article>
              <p className="text-xs font-semibold uppercase" style={{ color: MUTED, letterSpacing: "0.16em" }}>
                01 — Grading
              </p>
              <h3 className="mt-2 text-lg font-extrabold tracking-[-0.01em] text-white">
                Every grade, shown in the open
              </h3>
              <p className={`mt-2 text-sm font-normal leading-[1.6]`} style={{ color: MUTED }}>
                {verifiedCopy}
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.06}>
            <article>
              <p className="text-xs font-semibold uppercase" style={{ color: MUTED, letterSpacing: "0.16em" }}>
                02 — Average
              </p>
              <h3 className="mt-2 text-lg font-extrabold tracking-[-0.01em] text-white">
                An average you can check by hand
              </h3>
              <p className={`mt-2 text-sm font-normal leading-[1.6]`} style={{ color: MUTED }}>
                {gradeCopy}
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.12}>
            <article>
              <p className="text-xs font-semibold uppercase" style={{ color: MUTED, letterSpacing: "0.16em" }}>
                03 — Payout
              </p>
              <h3 className="mt-2 text-lg font-extrabold tracking-[-0.01em] text-white">
                A payout that adds as you go
              </h3>
              <p className={`mt-2 text-sm font-normal leading-[1.6]`} style={{ color: MUTED }}>
                {payoutCopy}
              </p>
            </article>
          </Reveal>
        </div>

        <Reveal delay={0.16}>
          <div
            aria-live="polite"
            className="mt-12 rounded-2xl px-6 py-5"
            style={{ border: `1px solid ${BORDER}` }}
          >
            <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TINT, letterSpacing: "0.16em" }}>
              Live from the grid above
            </p>
            <p className={`mt-2 ${PROSE_MD} text-base font-semibold leading-[1.6] text-white`}>
              {echoSentence(aggregate)}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
