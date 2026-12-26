import { CAPTION, Eyebrow, Reveal, SectionFolio, STAT_LABEL } from "./ui";
import { STATS, TESTIMONIALS } from "./data";

export function SocialProof() {
  return (
    <section id="proof" className="border-b border-zinc-800 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <Eyebrow>Across the catalog</Eyebrow>
            <SectionFolio n="04" />
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-6 grid grid-cols-2 gap-6 border-y border-zinc-800 py-8 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="min-w-0">
              <p
                className="text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold leading-none tabular-nums text-zinc-50"
                style={{ fontFamily: "var(--font-display-mono)" }}
              >
                {stat.value}
              </p>
              <p className={`mt-2 ${STAT_LABEL}`} style={{ color: "#A1A1AA" }}>
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.06} className="min-w-0">
              <figure
                className="flex h-full flex-col justify-between rounded-2xl border border-zinc-800 p-6"
                style={{ backgroundColor: "#13121A" }}
              >
                <blockquote>
                  <p aria-hidden="true" className="text-[32px] leading-none text-zinc-500">
                    &ldquo;
                  </p>
                  <p className="mt-1 text-[15px] font-normal leading-[1.6] text-zinc-300">{t.quote}</p>
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-[12px] font-semibold text-white"
                    style={{ backgroundColor: "#6E56CF" }}
                  >
                    {t.initials}
                  </span>
                  <span className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-zinc-100">{t.name}</p>
                    <p className={`truncate ${CAPTION}`} style={{ color: "#A1A1AA" }}>
                      {t.role}
                    </p>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
