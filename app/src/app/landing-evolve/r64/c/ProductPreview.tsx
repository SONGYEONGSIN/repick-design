import { ListingCard } from "./ListingCard";
import { LISTINGS } from "./data";
import { BODY_14, Eyebrow, Reveal, SectionFolio } from "./ui";

/**
 * Product preview section. Four different, fixed listings -- deliberately separate from the
 * auction item in the Hero -- showing the same four badge types (AI match %, condition grade,
 * seller verification, before/after discount) as ordinary buyer-facing catalog proof.
 */
export function ProductPreview() {
  return (
    <section id="preview" className="border-b border-zinc-800 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <Eyebrow>Recently sold</Eyebrow>
              <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.3rem)] font-extrabold tracking-[-0.01em] text-zinc-50">
                Every listing carries the same four-part proof.
              </h2>
              <p className={`mt-4 ${BODY_14}`}>
                Match score, condition grade, seller verification, and the price move — the same
                four signals the auction replay below is built from, on every item in the catalog.
              </p>
            </div>
            <SectionFolio n="02" />
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.map((listing, i) => (
            <Reveal key={listing.id} delay={i * 0.06} className="min-w-0">
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
