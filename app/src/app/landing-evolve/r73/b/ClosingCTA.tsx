import { ArrowRight } from "lucide-react";
import { LISTING_BY_SIDE, type CompareResult } from "./data";

/**
 * The comparison state doesn't end at the slider — it's read back out here, live, as the sentence
 * a visitor would actually say out loud about what they just did. Nothing in this paragraph is a
 * fixed string; swap `result` for a different divider position and every number in it changes.
 */
export default function ClosingCTA({ result }: { result: CompareResult }) {
  const low = Math.min(result.tierA, result.tierB);
  const high = Math.max(result.tierA, result.tierB);
  const signalsSeen = low === high ? `${low} of 4` : `${low} to ${high} of 4`;

  return (
    <section
      id="closing-cta"
      className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-28"
      aria-labelledby="closing-heading"
    >
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 lg:p-14">
        <h2 id="closing-heading" className="text-3xl font-extrabold tracking-[-0.02em] text-white lg:text-4xl">
          Your comparison, carried to the end.
        </h2>

        <p className="mt-4 max-w-[560px] text-base leading-[1.6] text-zinc-300 lg:text-[18px]">
          {result.leader === "tie" ? (
            <>
              You left the divider balanced: both listings were judged on {signalsSeen} signals and
              landed in a dead heat at{" "}
              <span className="tabular-nums font-semibold text-white">{result.scoreA}</span> points
              each. Go back and tip it either way to see who actually wins.
            </>
          ) : (
            <>
              With the divider where you left it, {LISTING_BY_SIDE[result.leader].name} was judged on
              more of what matters and came out{" "}
              <span className="tabular-nums font-semibold text-white">{result.diff}</span> points
              ahead ({signalsSeen} signals compared per side) — the exact gap an unverified listing
              would have hidden from you entirely.
            </>
          )}
        </p>

        <a
          href="#top"
          className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white outline-[#A78BFA] outline-offset-2 transition-colors hover:bg-[#6D28D9] focus-visible:outline-2"
        >
          Back to the top listing
          <ArrowRight aria-hidden className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
