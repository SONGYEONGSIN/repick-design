// The full catalog, continuing the exact order the hero just showed the top of. Every card here
// is the full ListingCard -- all three tags, and the per-criterion score breakdown disclosure --
// so a visitor who wants to see why a listing sits where it does can check the arithmetic on any
// of the five, not only the top three from the hero strip.

import { ListingCard } from "./ListingCard";
import type { ScoredListing } from "./scoring";
import { MUTED_TEXT, PROSE_WIDTH } from "./tokens";

interface ProductPreviewProps {
  ranked: ScoredListing[];
}

export function ProductPreview({ ranked }: ProductPreviewProps) {
  return (
    <section id="catalog" aria-labelledby="catalog-heading" className="px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 flex flex-col gap-3">
          <p aria-hidden="true" className={`text-[12px] font-semibold tracking-[0.12em] ${MUTED_TEXT}`}>02 / catalog</p>
          <h2 id="catalog-heading" className="max-w-[640px] text-[clamp(1.7rem,4.5vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
            Every listing, same order you set above
          </h2>
          <p className={`${PROSE_WIDTH} text-[15px] leading-[1.6] ${MUTED_TEXT}`}>
            This grid reads the same priority order and the same weighted formula as the hero
            strip. Drag a chip up there and these five cards re-sort right along with it.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ranked.map((scored, i) => (
            <li key={scored.listing.id} className="min-w-0">
              <ListingCard scored={scored} rank={i + 1} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
