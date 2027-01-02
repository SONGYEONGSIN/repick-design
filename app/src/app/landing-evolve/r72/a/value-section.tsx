import { CATEGORIES, formatCurrency, type AllocationStats, type Budgets, type FitByCategory } from "./data";
import { BudgetAllocator } from "./budget-allocator";
import { ListingCard } from "./listing-card";
import { SectionReveal } from "./section-reveal";
import { CAPTION, CARD_SURFACE, EYEBROW, STAT_LABEL } from "./ui";

export function ValueSection({
  boundaries,
  budgets,
  fitByCategory,
  stats,
  onChange,
}: {
  boundaries: [number, number];
  budgets: Budgets;
  fitByCategory: FitByCategory;
  stats: AllocationStats;
  onChange: (next: [number, number]) => void;
}) {
  return (
    <section id="allocate" className="border-t border-zinc-900 px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionReveal>
          <p className={EYEBROW}>Live allocation</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-4xl">
            Push a boundary and the shelf answers back.
          </h2>
          <p className="mt-4 max-w-[30rem] text-base font-normal leading-[1.6] text-zinc-400">
            Camera bodies, lenses, and field accessories all draw from one $2,000 pool below.
            Move either boundary and every number on this page, including the line near the
            button at the bottom, recalculates from that same split.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.05} className="mt-10">
          <div className={`${CARD_SURFACE} p-5 sm:p-8`}>
            <BudgetAllocator boundaries={boundaries} budgets={budgets} onChange={onChange} />
          </div>
        </SectionReveal>

        <SectionReveal delay={0.1} className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className={`${CARD_SURFACE} min-w-0 p-5`}>
            <p className={STAT_LABEL}>Listings that clear budget</p>
            <p className="tabular-nums mt-2 text-3xl font-extrabold text-zinc-50">{stats.totalFit}</p>
          </div>
          <div className={`${CARD_SURFACE} min-w-0 p-5`}>
            <p className={STAT_LABEL}>Average cut below retail</p>
            <p className="tabular-nums mt-2 text-3xl font-extrabold text-[#E11D48]">
              {stats.avgDiscountPct}%
            </p>
          </div>
          <div className={`${CARD_SURFACE} min-w-0 p-5`}>
            <p className={STAT_LABEL}>Saved across this mix</p>
            <p className="tabular-nums mt-2 text-3xl font-extrabold text-zinc-50">
              {formatCurrency(stats.totalSavings)}
            </p>
          </div>
        </SectionReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {CATEGORIES.map((cat, i) => {
            const items = fitByCategory[cat.id];
            return (
              <SectionReveal key={cat.id} delay={0.05 * i} className="min-w-0">
                <h3 className={CAPTION}>{cat.label}</h3>
                {items.length === 0 ? (
                  <p className="mt-3 text-sm font-normal leading-relaxed text-zinc-400">
                    Nothing in this column clears {formatCurrency(budgets[cat.id])} right now —
                    give it more room on the bar above.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {items.map((listing) => (
                      <li key={listing.id} className="min-w-0">
                        <ListingCard listing={listing} variant="compact" />
                      </li>
                    ))}
                  </ul>
                )}
              </SectionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
