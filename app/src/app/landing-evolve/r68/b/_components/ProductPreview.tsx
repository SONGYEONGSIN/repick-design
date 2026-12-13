import { ListingCard } from "./ListingCard";
import { sortByBlended, type EnrichedListing } from "../data";

/**
 * The full catalog, same nine listings, same blended score the hero and the value section use — no
 * second dataset and no second sort implementation, `sortByBlended` is called here exactly the way
 * it is in the value section's ranked table, so the two surfaces can never quietly disagree.
 */
export function ProductPreview({ enriched }: { enriched: EnrichedListing[] }) {
  const sorted = sortByBlended(enriched);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FBBF24]">
              The full pool
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-mono)" }}
              className="mt-3 text-[clamp(1.75rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
            >
              Open any card for the paper trail.
            </h2>
            <p className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#D4D4D8]">
              Match percentage, condition grade, verification status and the
              discount off retail sit in the same four-row table on every
              card, in the same order, every time. Expand one to read the
              seller&rsquo;s own words next to what repick&rsquo;s inspection
              actually found.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {sorted.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
