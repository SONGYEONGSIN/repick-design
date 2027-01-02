import { Reveal } from "./reveal";
import { ACCENT, CAPTION, EYEBROW, INK, MUTED_ON_SURFACE, PROSE_QUOTE, STAT_LABEL, SURFACE } from "./tokens";

const QUOTES = [
  {
    quote:
      "I swiped through a dozen pieces expecting to delete the app. Ten minutes later my feed actually looked like my closet.",
    name: "Priya N.",
    role: "Buyer, 3 purchases",
  },
  {
    quote:
      "The grading rubric is the reason I keep listing here instead of three other apps. Buyers trust the letter, not my adjectives.",
    name: "Devon R.",
    role: "Seller, verified since 2024",
  },
  {
    quote:
      "Watching the match percentage move while I was still deciding on the card was the first time a resale app felt alive.",
    name: "Marisol T.",
    role: "Buyer, 11 purchases",
  },
];

const STATS = [
  { value: "46,000+", label: "pieces graded" },
  { value: "92%", label: "avg. match accuracy" },
  { value: "4.9 / 5", label: "seller rating" },
];

export function SocialProof() {
  return (
    <section id="proof" className="px-4 py-24 sm:px-8 sm:py-28 lg:px-14" style={{ backgroundColor: SURFACE }}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            04 / 05 &middot; trusted both ways
          </p>
          <h2
            className="mt-3 max-w-xl text-[clamp(1.8rem,1.3rem+2vw,2.3rem)]"
            style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 800, letterSpacing: "-0.015em", color: INK }}
          >
            Buyers and sellers, held to one rubric.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {QUOTES.map((item, index) => (
            <Reveal key={item.name} delay={Math.min(index * 0.06, 0.18)} as="article" className="rounded-2xl border border-zinc-200 bg-white p-6">
              <span aria-hidden="true" className="text-[32px] font-extrabold leading-none" style={{ color: ACCENT }}>
                &ldquo;
              </span>
              <p className={`mt-2 text-[17px] font-normal leading-[1.55] text-zinc-700 ${PROSE_QUOTE}`}>{item.quote}</p>
              <p className="mt-4 text-[14px] font-extrabold" style={{ color: INK }}>
                {item.name}
              </p>
              <p className={CAPTION}>{item.role}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-12 grid grid-cols-1 gap-8 border-t border-zinc-200 pt-10 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-[clamp(1.8rem,1.4rem+1.6vw,2.4rem)] font-extrabold tabular-nums" style={{ color: INK }}>
                {stat.value}
              </p>
              <p className={`mt-1 ${STAT_LABEL} ${MUTED_ON_SURFACE}`}>{stat.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
