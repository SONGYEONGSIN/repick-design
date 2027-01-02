"use client";

import { useRef, useState } from "react";
import { Quote } from "lucide-react";
import { TESTIMONIALS } from "../data";

export function SocialProof() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function focusTab(next: number) {
    const i = (next + TESTIMONIALS.length) % TESTIMONIALS.length;
    setActive(i);
    tabRefs.current[i]?.focus();
  }

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-[clamp(1.5rem,4vw,2.1rem)] font-extrabold tracking-[-0.02em] text-white">
          People who set their own floor
        </h2>

        <div role="tablist" aria-label="Customer stories" className="mt-6 flex flex-wrap gap-2">
          {TESTIMONIALS.map((t, i) => {
            const selected = active === i;
            return (
              <button
                key={t.name}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`proof-tab-${i}`}
                aria-selected={selected}
                aria-controls={`proof-panel-${i}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") focusTab(i + 1);
                  if (e.key === "ArrowLeft") focusTab(i - 1);
                }}
                className="min-h-[36px] rounded-full border px-3.5 py-2 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                style={
                  selected
                    ? { backgroundColor: "#059669", borderColor: "#059669", color: "#0B0B0F" }
                    : { borderColor: "rgba(255,255,255,0.15)", color: "#D4D4D8" }
                }
              >
                {t.name}
              </button>
            );
          })}
        </div>

        {TESTIMONIALS.map((t, i) => (
          <div
            key={t.name}
            role="tabpanel"
            id={`proof-panel-${i}`}
            aria-labelledby={`proof-tab-${i}`}
            hidden={active !== i}
            className="mt-6 max-w-[620px] rounded-2xl border border-white/10 bg-[#111117] p-6"
          >
            <Quote aria-hidden className="h-5 w-5" style={{ color: "#34D399" }} />
            <blockquote className="mt-3 max-w-[493px] text-[16px] font-normal leading-[1.6] text-zinc-200">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <p className="mt-4 text-[13px] font-semibold text-white">
              {t.name} <span className="font-normal text-zinc-400">— {t.role}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
