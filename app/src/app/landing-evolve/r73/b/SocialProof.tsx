import { Quote } from "lucide-react";
import Reveal from "./Reveal";
import { CATALOG_STATS, TESTIMONIALS } from "./data";

export default function SocialProof() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="proof-heading">
      <Reveal className="max-w-[560px]">
        <h2 id="proof-heading" className="text-3xl font-extrabold tracking-[-0.02em] text-white lg:text-4xl">
          What showed up after people actually dragged it.
        </h2>
      </Reveal>

      <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {CATALOG_STATS.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.06} className="min-w-0 border-t border-white/10 pt-4">
            <dt className="text-xs leading-[1.5] text-zinc-400">{stat.label}</dt>
            <dd className="mt-1 tabular-nums text-3xl font-extrabold tracking-[-0.02em] text-white">{stat.value}</dd>
          </Reveal>
        ))}
      </dl>

      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {TESTIMONIALS.map((t, i) => (
          <Reveal
            key={t.name}
            delay={i * 0.08}
            className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.02] p-6"
          >
            <Quote aria-hidden className="h-5 w-5 text-[#A78BFA]" />
            <p className="mt-3 max-w-[560px] text-base leading-[1.6] text-zinc-300 lg:text-[18px]">
              {t.quote}
            </p>
            <p className="mt-4 text-sm font-semibold text-white">
              {t.name} <span className="font-normal text-zinc-400">&middot; {t.detail}</span>
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
