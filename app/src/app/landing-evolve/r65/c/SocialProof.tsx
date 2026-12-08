import { STATS, TESTIMONIALS } from "./data";
import { BODY_14, Folio, Reveal } from "./ui";

/**
 * Social proof: fixed stats + testimonials, deliberately static — the live, recomputing content
 * lives in the hero and the value section above; this section's job is just real-feeling,
 * unchanging texture.
 */
export function SocialProof() {
  return (
    <section className="border-b border-[#E4E4E7] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <h2 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-extrabold tracking-[-0.01em] text-[#18181B]">
              People keep finding the same listing twice.
            </h2>
            <Folio n="04" total="05" />
          </div>
        </Reveal>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-[#E4E4E7] py-8 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">{stat.label}</dt>
              <dd className="mt-1 text-[22px] font-extrabold tabular-nums text-[#18181B]">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.06} className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
              <p className={BODY_14}>&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-4 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#52525B]"
                >
                  {t.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#18181B]">{t.name}</p>
                  <p className="truncate text-[11px] text-[#52525B]">{t.role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
