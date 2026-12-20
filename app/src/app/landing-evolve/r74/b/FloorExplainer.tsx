import { ShieldCheck, Target, Table2 } from "lucide-react";
import { Reveal } from "./Reveal";

/**
 * Editorial explainer, three steps. The big "100" behind the copy is decorative but still
 * a real visible text node — sized and colored to clear 3:1 against the dark background
 * as large text, not hidden from contrast checks by aria-hidden alone.
 */
export function FloorExplainer() {
  return (
    <section className="relative overflow-hidden border-t border-zinc-800 bg-[#0B0B0F] py-20 sm:py-24">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-6 select-none font-extrabold text-zinc-500"
        style={{ fontSize: "clamp(8rem, 22vw, 16rem)", lineHeight: 1, letterSpacing: "-0.04em" }}
      >
        100
      </span>
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <Reveal>
          <p className="text-[11px] font-semibold text-amber-400" style={{ letterSpacing: "0.28em" }}>
            HOW THE FLOOR HOLDS
          </p>
          <h2 className="mt-4 max-w-xl text-2xl font-extrabold leading-[1.15] tracking-[-0.02em] text-white sm:text-3xl">
            Three steps, one number, zero averaging.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-flow-col sm:grid-rows-[auto_auto] sm:grid-cols-3">
            <dt className="flex items-center gap-2.5 text-base font-semibold text-white">
              <Target size={18} className="text-amber-400" aria-hidden="true" />
              Set a line
            </dt>
            <dd className="max-w-[18rem] text-sm font-normal leading-[1.6] text-zinc-400">
              Turn the dial to the minimum trust score you&apos;ll accept. No weighting, no blend —
              just a line a seller is either above or below.
            </dd>

            <dt className="flex items-center gap-2.5 text-base font-semibold text-white">
              <Table2 size={18} className="text-amber-400" aria-hidden="true" />
              Watch the roster answer
            </dt>
            <dd className="max-w-[18rem] text-sm font-normal leading-[1.6] text-zinc-400">
              Every seller keeps their rank. Crossing your line only changes whether they&apos;re
              marked as clearing it — struck through and labeled the moment they fall short.
            </dd>

            <dt className="flex items-center gap-2.5 text-base font-semibold text-white">
              <ShieldCheck size={18} className="text-amber-400" aria-hidden="true" />
              Carry the count forward
            </dt>
            <dd className="max-w-[18rem] text-sm font-normal leading-[1.6] text-zinc-400">
              The qualifying count you see in the dial card is the same count quoted at the
              bottom of this page — one calculation, read twice.
            </dd>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
