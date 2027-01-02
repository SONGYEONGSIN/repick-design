import type { MatchSummary } from "./data";
import { TOTAL_LISTINGS } from "./data";
import { ACCENT_TEXT, EYEBROW, MUTED_TEXT, PROSE_WIDTH, STAT_LABEL } from "./tokens";

function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

interface ValueSectionProps {
  summary: MatchSummary;
  answeredCount: number;
}

export function ValueSection({ summary, answeredCount }: ValueSectionProps) {
  const hasAnswered = answeredCount > 0;

  return (
    <section aria-labelledby="value-heading" className="border-t border-[#1C1C24] px-4 py-24 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <p className={`${EYEBROW} text-[#9A95FF]`}>What moves, not what&rsquo;s fixed</p>
        <h2 id="value-heading" className="mt-2 max-w-[640px] text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
          Three numbers that recompute on every answer
        </h2>
        <p className={`${PROSE_WIDTH} mt-3 text-[15px] leading-[1.6] text-[#A1A1AA]`}>
          None of this is a reveal at the end. Each card below reads straight from whatever
          you&apos;ve answered in the intake so far — change an answer up there and watch these follow.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#1C1C24] bg-[#15151B] p-6">
            <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Still in range</p>
            <p className="mt-3 text-[40px] font-extrabold leading-none tracking-[-0.02em] text-white">
              {summary.count}
              <span className={`ml-1 text-[18px] font-semibold ${MUTED_TEXT}`}>/ {TOTAL_LISTINGS}</span>
            </p>
            <p className={`mt-3 text-[13px] leading-relaxed ${MUTED_TEXT}`}>
              {hasAnswered
                ? `Bodies left after your ${answeredCount} answer${answeredCount === 1 ? "" : "s"} so far.`
                : "The full pool, before you've answered anything above."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#1C1C24] bg-[#15151B] p-6">
            <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Average discount</p>
            <p className="mt-3 text-[40px] font-extrabold leading-none tracking-[-0.02em] text-white">
              {summary.avgDiscount === null ? "—" : `${summary.avgDiscount}%`}
            </p>
            <p className={`mt-3 text-[13px] leading-relaxed ${MUTED_TEXT}`}>
              {summary.avgDiscount === null
                ? "No body clears every current answer yet."
                : "Below retail, averaged across exactly the listings still in range."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#1C1C24] bg-[#15151B] p-6">
            <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Your top match right now</p>
            {summary.topMatch ? (
              <>
                <p className="mt-3 truncate text-[22px] font-extrabold leading-tight text-white">
                  {summary.topMatch.name}
                </p>
                <p className={`mt-1 text-[13px] ${ACCENT_TEXT}`}>
                  {formatUsd(summary.topMatch.price)} · {summary.topMatch.matchScore} confidence score
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-[22px] font-extrabold leading-tight text-white">None yet</p>
                <p className={`mt-1 text-[13px] ${MUTED_TEXT}`}>Loosen one answer above to see a match.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
