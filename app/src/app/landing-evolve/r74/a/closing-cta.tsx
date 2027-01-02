import { ArrowRight } from "lucide-react";
import { BASE_PRICE_USD } from "./data";
import Reveal from "./reveal";

type ClosingCTAProps = {
  grade: string;
  finalPrice: number;
  totalDeduction: number;
};

export default function ClosingCTA({ grade, finalPrice, totalDeduction }: ClosingCTAProps) {
  return (
    <section id="get-started" className="bg-white py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 sm:px-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-700">
              Ready when you are
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-mono)" }}
              className="mt-4 text-[clamp(1.8rem,4vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-zinc-900"
            >
              Your tagged pair would list at ${finalPrice}.
            </h2>
            <p className="mt-4 max-w-[33rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
              {totalDeduction > 0
                ? `That's Grade ${grade} after $${totalDeduction} off the $${BASE_PRICE_USD} ask — the same five flags from the tagger above, added up the same way for every seller.`
                : `With no flags placed, that's a clean Grade ${grade} at the full $${BASE_PRICE_USD} ask. Go tag a scuff above and watch this number move.`}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#tagger"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-teal-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Start your listing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#how-grading-works"
                className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Review the full rubric
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
