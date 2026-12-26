import { NETWORK_STATS } from "./data";
import Reveal from "./reveal";

export default function StatsBand() {
  return (
    <section id="inspection-network" className="border-b border-zinc-200 bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-700">
            Inspection network
          </p>
          <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl">
            The rubric is only as good as who applies it
          </h2>
          <p className="mt-3 max-w-[33rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
            Every pair is checked in person against the same five zones, by an inspector trained
            on this exact deduction table — not by whoever is selling it.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {NETWORK_STATS.map((stat, index) => (
            <Reveal key={stat.id} delay={index * 0.06}>
              <div className="border-l-2 border-teal-600 pl-5">
                <p
                  style={{ fontFamily: "var(--font-display-mono)" }}
                  className="text-4xl font-extrabold tracking-[-0.02em] text-zinc-900"
                >
                  {stat.value}
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
