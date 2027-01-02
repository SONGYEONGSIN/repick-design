import { ACCENT, ACCENT_SMALL, MUTED_TEXT, PROSE_QUOTE } from "./tokens";
import { Reveal } from "./reveal";

const STATS = [
  { value: "4.8/5", label: "average match rating" },
  { value: "91%", label: "keep their first match" },
  { value: "48hr", label: "average verification turnaround" },
] as const;

const QUOTES = [
  {
    quote:
      "I picked designer archive without thinking it would matter much — the reasoning line actually named the stitch-pattern check. That's the first resale app that told me why, not just what.",
    name: "Priya R.",
    role: "Bought a tailored blazer",
  },
  {
    quote:
      "Set a $600+ ceiling expecting a smaller discount, and the page said so outright before I even opened a listing. Nothing about this felt like a guess.",
    name: "Marcus T.",
    role: "Bought a laptop",
  },
  {
    quote:
      "Expert-graded only cut my options from dozens to four, and every one of them was actually graded, not just described as mint by the seller.",
    name: "Dana K.",
    role: "Bought a vintage watch",
  },
] as const;

export function SocialProof() {
  return (
    <section id="proof" className="bg-[#FAFAFA] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <p className="text-[13px] font-semibold tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
            Why people trust it
          </p>
          <h2
            className="mt-2 max-w-[640px] text-[28px] font-extrabold leading-tight text-[#14120F] sm:text-[34px]"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            The reasoning holds up once you check it.
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-10 grid grid-cols-1 gap-6 border-y border-zinc-200 py-8 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-[30px] font-extrabold" style={{ color: ACCENT }}>
                  {stat.value}
                </p>
                <p className={`mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${MUTED_TEXT}`}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <ul className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} as="li" delay={i * 0.08}>
              <figure className="flex h-full flex-col gap-4">
                <span aria-hidden="true" className="text-[34px] font-extrabold leading-none text-zinc-300">
                  &ldquo;
                </span>
                <blockquote className={`-mt-6 flex-1 text-[15px] font-normal leading-relaxed text-[#14120F] ${PROSE_QUOTE}`}>
                  {q.quote}
                </blockquote>
                <figcaption className={`text-[13px] font-semibold ${MUTED_TEXT}`}>
                  {q.name} <span className="font-normal text-zinc-500">— {q.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
