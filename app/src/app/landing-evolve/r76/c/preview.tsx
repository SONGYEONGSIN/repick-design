"use client";

import { PREVIEW_LISTINGS } from "./data";
import { ListingCard } from "./listing-card";
import { Reveal } from "./reveal";
import { EYEBROW, HEADING_TRACKING, PROSE_16 } from "./tokens";

/** 2nd beat — more graded lots beyond the hero's single featured listing. */
export function Preview() {
  return (
    <section id="preview" className="border-b border-zinc-900 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={`${EYEBROW} text-zinc-400`}>Also open for standby bids</p>
          <h2 className={`mt-3 max-w-[640px] text-3xl font-extrabold text-white sm:text-4xl ${HEADING_TRACKING}`}>
            Three more lots running the same tiered math
          </h2>
          <p className={`mt-3 ${PROSE_16} text-base leading-[1.6] text-zinc-400`}>
            Each one carries the same proof: a match score against your saved searches, a
            condition grade, a verification check, and the gap between the first sticker and
            today&apos;s.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PREVIEW_LISTINGS.map((listing, i) => (
            <Reveal key={listing.id} delay={i * 70}>
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
