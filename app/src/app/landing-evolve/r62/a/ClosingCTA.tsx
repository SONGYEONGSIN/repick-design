import { ArrowRight } from "lucide-react";
import { COLOR } from "./theme";
import { discountPct, formatUSD, type RankedListing } from "./data";

/**
 * Every figure here — title, match %, grade, price, discount % — is read off the SAME `winner`
 * object (`deriveRanking(order).winner`) the Hero cites, passed down from LandingShell. There is
 * no second, independently-typed copy of any of these numbers.
 */
export function ClosingCTA({ winner }: { winner: RankedListing }) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="cta-heading">
      <div className="mx-auto max-w-6xl">
        <div
          className="flex flex-col items-start gap-5 rounded-2xl p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-10"
          style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
        >
          <div className="min-w-0 max-w-[52ch]">
            <h2
              id="cta-heading"
              className="text-2xl font-extrabold lg:text-3xl"
              style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, letterSpacing: "-0.02em" }}
            >
              Get matched to your top pick.
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Under your current stack, that&apos;s{" "}
              <strong style={{ color: COLOR.ink, fontWeight: 600 }}>{winner.title}</strong> —{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentStrong }}>
                {winner.matchPct}% match
              </span>
              , {winner.grade},{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.ink }}>
                {formatUSD(winner.priceAfter)}
              </span>{" "}
              after a <span className="tabular-nums">{discountPct(winner)}%</span> discount. Reorder the
              stack above and this offer updates with it.
            </p>
          </div>
          <a
            href="#priority-stack"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
          >
            Back to the priority stack
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
