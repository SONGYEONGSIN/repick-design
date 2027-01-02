import { DEFECTS } from "./data";
import Reveal from "./reveal";

/**
 * Ghost numbers here are zinc-500 at 64px — 4.83:1 against the white card, which clears the 3:1
 * floor for large text with headroom (see candidates/a.md for the full calculation).
 */
export default function DefectGrid() {
  return (
    <section className="border-b border-zinc-200 bg-zinc-50 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-700">
            The five zones
          </p>
          <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl">
            What inspectors actually check
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEFECTS.map((defect, index) => (
            <Reveal key={defect.id} delay={index * 0.05}>
              <article className="relative h-full overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6">
                <span
                  aria-hidden="true"
                  style={{ fontFamily: "var(--font-display-mono)" }}
                  className="pointer-events-none absolute -right-2 -top-3 select-none text-[64px] font-extrabold leading-none text-zinc-500"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {defect.severity} flag
                </p>
                <h3 className="relative mt-2 text-lg font-semibold tracking-[-0.01em] text-zinc-900">
                  {defect.name}
                </h3>
                <p className="relative mt-2 max-w-[28rem] text-sm font-normal leading-[1.6] text-zinc-600">
                  {defect.note}
                </p>
                <p className="relative mt-4 text-sm font-semibold text-teal-700">
                  Typical deduction: -${defect.deductionUsd}
                </p>
              </article>
            </Reveal>
          ))}

          <Reveal delay={DEFECTS.length * 0.05}>
            <article className="flex h-full flex-col justify-center rounded-2xl border border-dashed border-zinc-300 bg-white p-6">
              <p className="text-sm font-semibold text-zinc-900">
                Every zone is checked on every pair
              </p>
              <p className="mt-2 text-sm font-normal leading-[1.6] text-zinc-600">
                Inspectors work this same five-zone pass in person before a listing goes live —
                the tagger above just makes the arithmetic visible.
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
