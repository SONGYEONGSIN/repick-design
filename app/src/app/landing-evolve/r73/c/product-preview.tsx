import { LISTINGS } from "./data";
import { ListingCard } from "./listing-card";
import { Reveal } from "./reveal";
import { EYEBROW, H2, H2_STYLE, PROSE } from "./ui";

export function ProductPreview() {
  return (
    <section id="picks" className="border-t border-zinc-900 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW}>All five, graded</p>
          <h2 className={`mt-4 ${H2}`} style={H2_STYLE}>
            The same five listings your checkboxes will use.
          </h2>
          <p className={`mt-4 ${PROSE}`}>
            Every card below carries the inspection record a Repick technician wrote by hand: a
            condition grade, a seller check, and the reasoning behind the match score — open it up
            on any card.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {LISTINGS.map((listing, i) => (
            <Reveal key={listing.id} delay={Math.min(i, 3) * 0.04} className="min-w-0">
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
