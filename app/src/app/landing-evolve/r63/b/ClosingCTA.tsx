import { ArrowRight } from "lucide-react";
import { COLOR } from "./theme";
import type { FlowResult } from "./data";

/**
 * Every figure here is read off the SAME `flow` object (deriveFlow(tolerance,
 * turnaround)) the Hero cites, passed down from LandingShell. The manipulated
 * state stays alive all the way to the closing CTA — there is no second,
 * hardcoded restatement of "eligible" here.
 */
export function ClosingCTA({ flow }: { flow: FlowResult }) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="cta-heading">
      <div className="mx-auto max-w-6xl">
        <div
          className="flex flex-col items-start gap-5 rounded-2xl p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-10"
          style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
        >
          <div className="min-w-0 max-w-[493px]">
            <h2
              id="cta-heading"
              className="text-2xl font-extrabold lg:text-3xl"
              style={{ fontFamily: "var(--font-display-mono)", color: COLOR.ink, letterSpacing: "-0.01em" }}
            >
              {flow.eligible} listings are eligible for you right now.
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              That&apos;s{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentStrong }}>
                {flow.eligiblePct}%
              </span>{" "}
              of the full {flow.full}-listing catalog, under your current condition and turnaround terms.
              Adjust either tag group and this number updates with it.
            </p>
          </div>
          <a
            href="#eligibility-flow"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
          >
            Adjust your terms
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
