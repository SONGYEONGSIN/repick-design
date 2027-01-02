"use client";

import { PRODUCTS, type CheckpointId } from "./data";
import { trustScore } from "./model";
import { ProductCard } from "./ProductCard";
import { CAPTION, FG, MUTED } from "./tokens";

interface ProductPreviewProps {
  revealed: ReadonlySet<CheckpointId>;
}

/**
 * The richer product section — four more listings beyond the Hero's flagship card, each carrying
 * the same four proof badges plus the same live protection status. As the visitor opens more
 * checks above, cards here visibly flip from "Protection pending" to "Protected" one at a time
 * (unlock thresholds sit at 40/60/80/100, in step with the 20-point checks) — this is the section
 * where the mechanic's effect on real inventory is most visible.
 */
export function ProductPreview({ revealed }: ProductPreviewProps) {
  const score = trustScore(revealed);
  const listed = PRODUCTS.slice(1);

  return (
    <section id="listings" className="px-4 py-14 sm:px-8 lg:px-12 lg:py-24">
      <div className="max-w-[1180px]">
        <p className={CAPTION} style={{ color: MUTED }}>
          More listings
        </p>
        <h2 className="mt-2 max-w-[640px] text-[clamp(1.6rem,2.8vw+0.8rem,2.3rem)] font-extrabold leading-[1.1] tracking-[-0.02em]" style={{ color: FG }}>
          Four more, each unlocking at its own trust threshold.
        </h2>
        <p className="mt-3 max-w-[560px] text-[14.5px] font-normal leading-[1.6]" style={{ color: MUTED }}>
          Nothing here is reshuffled or hidden — every card below always shows its price, grade
          and match. Only the protection line changes as your score climbs.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listed.map((product) => (
            <ProductCard key={product.id} product={product} score={score} variant="full" />
          ))}
        </div>
      </div>
    </section>
  );
}
