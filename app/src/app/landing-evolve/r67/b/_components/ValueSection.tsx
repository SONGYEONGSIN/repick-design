import Reveal from "./Reveal";
import { eyebrow } from "../lib/ui";

const PILLARS = [
  {
    n: "01",
    title: "The math is recomputed, not looked up",
    body: "Match percentage and price drop aren't stored labels pulled off a shelf — they're worked out from the price and retail figures on file the instant a piece enters the tray, so pulling a column never leaves a stale number behind.",
  },
  {
    n: "02",
    title: "Grades come from inspection notes, not guesswork",
    body: "Every condition grade ships with the actual note a grader wrote — a scuffed corner, a re-linked bracelet, a replaced crystal — so a B+ means something specific instead of a vague stamp.",
  },
  {
    n: "03",
    title: "One seller record, not a scattered rating",
    body: "Seller tier, star rating and review count travel with the piece into the row, so a steep price drop from a thin seller history reads differently than the same drop from a seller with hundreds of reviews.",
  },
];

export default function ValueSection() {
  return (
    <section aria-labelledby="value-heading" className="bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal className="max-w-[38rem]">
          <p className={[eyebrow, "text-amber-700"].join(" ")}>Behind the row</p>
          <h2 id="value-heading" className="mt-3 font-extrabold text-2xl leading-tight text-zinc-900 lg:text-3xl">
            Behind every column in that row
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.n} delay={i * 0.08} className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-5 left-0 font-extrabold text-5xl tabular-nums tracking-[0.12em] text-zinc-500 select-none lg:text-6xl"
              >
                {pillar.n}
              </span>
              <div className="relative pt-9">
                <h3 className="font-extrabold text-base text-zinc-900">{pillar.title}</h3>
                <p className="mt-2 max-w-[29rem] font-normal text-sm leading-[1.6] text-zinc-600">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
