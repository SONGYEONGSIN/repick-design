import { Quote } from "lucide-react";
import Reveal from "./reveal";
import { AVG_TRUST_WEIGHT, FIELD_NOTES, getListing } from "./data";

export default function SocialProof() {
  return (
    <section id="buyer-notes" className="bg-white py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p
            style={{ letterSpacing: "0.16em" }}
            className="text-xs font-semibold uppercase text-zinc-500"
          >
            03 — What three buyers found behind the line
          </p>
          <h2 className="mt-3 max-w-[34rem] text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold leading-[1.3] tracking-[-0.02em] text-zinc-900">
            Nova Timepieces&rsquo; five listings average a{" "}
            <span className="tabular-nums text-[#4338CA]">{AVG_TRUST_WEIGHT}/100</span> trust
            weight. Here&rsquo;s what each of these three decided to do with that number.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FIELD_NOTES.map((note, index) => {
            const listing = getListing(note.listingId);
            return (
              <Reveal key={note.id} delay={index * 0.06} className="min-w-0">
                <figure className="flex h-full flex-col gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
                  <Quote className="h-5 w-5 text-[#4338CA]" aria-hidden="true" />
                  <blockquote className="flex-1 text-sm font-normal leading-[1.6] text-zinc-700">
                    &ldquo;{note.quote}&rdquo;
                  </blockquote>
                  <figcaption className="text-sm font-semibold text-zinc-900">
                    {note.name}
                    <span className="block text-xs font-normal text-zinc-600">
                      Bought the {listing.name}, trust weight{" "}
                      <span className="tabular-nums">{listing.trustWeight}/100</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
