"use client";

import type { Persona } from "../copy";
import { VALUE_SPLIT } from "../copy";
import { PersonaToggle } from "./PersonaToggle";
import { Reveal } from "./Reveal";

export function ValueSplit({
  persona,
  onChange,
}: {
  persona: Persona;
  onChange: (next: Persona) => void;
}) {
  const copy = VALUE_SPLIT[persona];

  return (
    <section className="bg-zinc-50 px-4 py-24 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.28em] text-amber-700">{copy.eyebrow}</p>
              <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl lg:text-4xl">
                {copy.heading}
              </h2>
            </div>
            {/* Same lifted state as the Hero toggle — not a second source of truth,
                just a second place to flip the one switch. */}
            <PersonaToggle persona={persona} onChange={onChange} size="sm" />
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {copy.columns.map((col, i) => (
            <Reveal key={col.label} delay={i * 0.08}>
              <div className="h-full rounded-2xl border border-zinc-200 bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{col.label}</p>
                <p className="mt-2 text-4xl font-extrabold tracking-[-0.02em] text-amber-600">{col.value}</p>
                <p className="mt-3 max-w-[280px] text-[14px] leading-[1.6] text-zinc-600">{col.caption}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
