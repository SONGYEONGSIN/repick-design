import { formatCurrency, TOTAL_BUDGET, type AllocationStats } from "./data";
import { SectionReveal } from "./section-reveal";
import { BTN_GHOST, BTN_PRIMARY, EYEBROW } from "./ui";

export function ClosingCta({ stats }: { stats: AllocationStats }) {
  return (
    <section className="border-t border-zinc-900 px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-4xl text-center">
        <SectionReveal>
          <p className={EYEBROW}>Ready when you are</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-5xl">
            Your {formatCurrency(TOTAL_BUDGET)} is already working.
          </h2>
          <p className="tabular-nums mx-auto mt-5 max-w-[30rem] text-base font-normal leading-[1.6] text-zinc-400">
            At your current split, {stats.totalFit} graded listings clear budget, averaging{" "}
            {stats.avgDiscountPct}% under retail — {formatCurrency(stats.totalSavings)} saved
            across the mix.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="#allocate" className={BTN_PRIMARY}>
              Lock in this split
            </a>
            <a href="#picks" className={BTN_GHOST}>
              Review the listings
            </a>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
