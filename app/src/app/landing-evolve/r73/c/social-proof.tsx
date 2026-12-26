"use client";

import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useState } from "react";
import { Reveal } from "./reveal";
import { CARD_SURFACE, EYEBROW, FOCUS, H2, H2_STYLE } from "./ui";

interface Note {
  quote: string;
  name: string;
  place: string;
}

const NOTES: Note[] = [
  {
    quote:
      "I had the table down to two columns before I trusted either one. Checking a third in made it obvious the Vado was worth the extra money.",
    name: "Reyna A.",
    place: "Seattle, WA",
  },
  {
    quote:
      "The grade on my RadRover matched what showed up on my porch, tire wear and all. No surprise gap between the listing and the box.",
    name: "Theo M.",
    place: "Madison, WI",
  },
  {
    quote:
      "Kept the Lectric checked the whole time just to watch it lose. Seeing the score instead of a star rating made the price make sense.",
    name: "Priya D.",
    place: "Raleigh, NC",
  },
];

const TRUST_STATS = [
  { value: "2,114", label: "Graded trades closed" },
  { value: "4.8 / 5", label: "Average condition rating" },
  { value: "91%", label: "Buyers who keep their first pick" },
];

export function SocialProof() {
  const [index, setIndex] = useState(0);
  const note = NOTES[index];

  function show(next: number) {
    setIndex((next + NOTES.length) % NOTES.length);
  }

  return (
    <section className="border-t border-zinc-900 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW}>From the trade log</p>
          <h2 className={`mt-4 ${H2}`} style={H2_STYLE}>
            Other shoppers ran the same table.
          </h2>
        </Reveal>

        <Reveal delay={0.05} className="mt-10">
          <div className={`${CARD_SURFACE} min-w-0 p-6 sm:p-8`}>
            <Quote aria-hidden="true" className="h-6 w-6 text-zinc-700" />
            <blockquote className="mt-3 text-base font-normal leading-[1.6] text-zinc-200" aria-live="polite">
              <p>&ldquo;{note.quote}&rdquo;</p>
            </blockquote>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <figcaption className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                {note.name} &mdash; {note.place}
              </figcaption>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => show(index - 1)}
                  aria-label="Show the previous shopper note"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 text-zinc-100 transition-colors hover:border-zinc-500 ${FOCUS}`}
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                <p className="tabular-nums text-xs font-normal text-zinc-400">
                  {index + 1} / {NOTES.length}
                </p>
                <button
                  type="button"
                  onClick={() => show(index + 1)}
                  aria-label="Show the next shopper note"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 text-zinc-100 transition-colors hover:border-zinc-500 ${FOCUS}`}
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TRUST_STATS.map((stat) => (
            <div key={stat.label} className={`${CARD_SURFACE} min-w-0 p-5`}>
              <p className="tabular-nums text-2xl font-extrabold text-zinc-50">{stat.value}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
