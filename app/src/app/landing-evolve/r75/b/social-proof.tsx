import { Quote } from "lucide-react";
import Reveal from "./reveal";
import { FIELD_NOTES, TOTAL_ITEMS_SOLD_30D, getRegion } from "./data";

export default function SocialProof() {
  return (
    <section id="field-notes" className="bg-white py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            03 — Field notes
          </p>
          <h2 className="mt-3 max-w-[34rem] text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold leading-[1.3] tracking-[-0.02em] text-zinc-900">
            <span className="tabular-nums text-rose-700">{TOTAL_ITEMS_SOLD_30D}</span> running-shoe
            resales closed across these seven regions last month. Three of those sales, in the
            sellers&rsquo; own words:
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FIELD_NOTES.map((note, index) => {
            const region = getRegion(note.regionId);
            return (
              <Reveal key={note.id} delay={index * 0.06} className="min-w-0">
                <figure className="flex h-full flex-col gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
                  <Quote className="h-5 w-5 text-rose-700" aria-hidden="true" />
                  <blockquote className="flex-1 text-sm font-normal leading-[1.6] text-zinc-700">
                    &ldquo;{note.quote}&rdquo;
                  </blockquote>
                  <figcaption className="text-sm font-semibold text-zinc-900">
                    {note.name}
                    <span className="block text-xs font-normal text-zinc-600">
                      Sold in {region.name}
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
