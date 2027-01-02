"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Quote } from "lucide-react";
import { TESTIMONIALS, TRUST_STATS } from "./data";

export default function SocialProof() {
  const [active, setActive] = useState(0);
  const tabIdBase = useId();
  const current = TESTIMONIALS[active];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Roving tabindex per the APG tabs pattern: Tab enters/exits the tablist once, arrow keys move
  // (and activate) within it, so every tab stays reachable without a second Tab stop per tab.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = TESTIMONIALS.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="hidden select-none text-[4rem] font-normal leading-none text-zinc-400 sm:block sm:text-[5rem]"
          >
            03
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Social proof
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-white lg:text-3xl">
              Checked by more than a grading scale.
            </h2>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-6 border-y border-white/10 py-8 sm:grid-cols-3">
          {TRUST_STATS.map((stat) => (
            <div key={stat.id} className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                {stat.label}
              </dt>
              <dd className="mt-1 text-3xl font-extrabold tabular-nums tracking-[-0.02em] text-white">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[auto_1fr]">
          <div
            role="tablist"
            aria-label="Buyer testimonials"
            className="flex min-w-0 flex-wrap gap-2 lg:flex-col lg:flex-nowrap"
          >
            {TESTIMONIALS.map((t, i) => {
              const selected = i === active;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={`${tabIdBase}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${tabIdBase}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(event) => onTabKeyDown(event, i)}
                  className={`min-h-[24px] whitespace-nowrap rounded-full border px-3 py-1.5 text-left text-xs font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-amber-400 lg:w-40 ${
                    selected
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-white/15 text-zinc-400 hover:text-white"
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div
            id={`${tabIdBase}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabIdBase}-tab-${active}`}
            className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:p-8"
          >
            <figure>
              <Quote className="h-6 w-6 text-amber-400" aria-hidden="true" />
              <blockquote className="mt-3 max-w-[493px] text-base leading-[1.6] text-white">
                {current.quote}
              </blockquote>
              <figcaption className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                {current.name} &middot; {current.detail}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
