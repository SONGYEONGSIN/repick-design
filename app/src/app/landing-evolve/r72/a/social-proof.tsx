import { SectionReveal } from "./section-reveal";
import { CARD_SURFACE, EYEBROW } from "./ui";

const NOTES = [
  {
    quote:
      "I filled a whole kit bag under budget without ever getting a blurry photo of a scratch I'd find later.",
    name: "Mara T.",
    place: "Portland, OR",
  },
  {
    quote: "The grade on my R6 matched exactly what showed up. No surprises when the box opened.",
    name: "Dev K.",
    place: "Austin, TX",
  },
  {
    quote:
      "Pushed more of the budget toward glass instead of a body and still walked away with four pieces.",
    name: "Priya N.",
    place: "Chicago, IL",
  },
];

const TRUST_STATS = [
  { value: "1,842", label: "Verified trades closed" },
  { value: "4.8 / 5", label: "Average condition rating" },
  { value: "92%", label: "Buyers who keep their first pick" },
];

export function SocialProof() {
  return (
    <section className="border-t border-zinc-900 px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionReveal>
          <p className={EYEBROW}>From the trade log</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-4xl">
            Notes from people who already split a budget here.
          </h2>
        </SectionReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {NOTES.map((note, i) => (
            <SectionReveal key={note.name} delay={0.05 * i} className="min-w-0">
              <figure className={`${CARD_SURFACE} h-full min-w-0 p-6`}>
                <blockquote className="text-base font-normal leading-[1.6] text-zinc-200">
                  <p>&ldquo;{note.quote}&rdquo;</p>
                </blockquote>
                <figcaption className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-zinc-400">
                  {note.name} — {note.place}
                </figcaption>
              </figure>
            </SectionReveal>
          ))}
        </div>

        <SectionReveal delay={0.15} className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TRUST_STATS.map((stat) => (
            <div key={stat.label} className={`${CARD_SURFACE} min-w-0 p-5`}>
              <p className="tabular-nums text-2xl font-extrabold text-zinc-50">{stat.value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-zinc-400">
                {stat.label}
              </p>
            </div>
          ))}
        </SectionReveal>
      </div>
    </section>
  );
}
