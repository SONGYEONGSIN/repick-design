"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "./Reveal";
import { countForActive, FILTER_META, LISTINGS } from "./data";
import { FILTER_KEYS, type FilterKey } from "./venn-geometry";
import { ACCENT_TEXT, BORDER, FOCUS_RING, FOCUS_RING_ON_INK, INK, MUTED, PROSE_480 } from "./tokens";

export function ClosingCTA({ active }: { active: Record<FilterKey, boolean> }) {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [submittedCount, setSubmittedCount] = useState<number | null>(null);

  const count = countForActive(active);
  const activeLabels = FILTER_KEYS.filter((k) => active[k]).map((k) => FILTER_META[k].label);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    // Captures the live derived count at the moment of submission — a real echo of the same
    // state driving the diagram above, not a frozen/unrelated number.
    setSubmittedCount(count);
  }

  return (
    <section id="closing" className="pb-24 pt-4">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col gap-8 rounded-[32px] border p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between" style={{ borderColor: BORDER, backgroundColor: "#FAFAFA" }}>
            <div className="max-w-[560px]">
              <h2
                style={{ color: INK }}
                className="[font-family:var(--font-display-grotesk)] text-[clamp(1.6rem,1.1rem+2.2vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.02em] tabular-nums"
              >
                {count} of {LISTINGS.length} listings clear every check you&apos;ve turned on.
              </h2>
              {/* 480px at 16px body copy -> 480/(0.44*16) ≈ 68.2 chars, under the 70-char target. */}
              <p className={`${PROSE_480} mt-4 text-[16px] leading-[1.6]`} style={{ color: MUTED }}>
                {activeLabels.length > 0
                  ? `Right now that's ${activeLabels.join(", ")} — the exact combination you left active in the diagram above.`
                  : "Turn any of the three checks back on above and this count updates with it."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#value"
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none ${FOCUS_RING_ON_INK}`}
                  style={{ backgroundColor: INK, color: "#FFFFFF" }}
                >
                  Browse these listings
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex w-full max-w-[360px] flex-col gap-2.5" noValidate>
              <label htmlFor={emailId} className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: MUTED }}>
                Get an alert for this exact combination
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className={`min-w-0 flex-1 rounded-full border px-4 py-2.5 text-[14px] font-normal ${FOCUS_RING}`}
                  style={{ borderColor: BORDER, color: INK, backgroundColor: "#FFFFFF" }}
                  placeholder="you@example.com"
                />
                <button
                  type="submit"
                  className={`shrink-0 rounded-full border px-5 py-2.5 text-[14px] font-semibold ${FOCUS_RING}`}
                  style={{ borderColor: INK, color: INK, backgroundColor: "#FFFFFF" }}
                >
                  Notify me
                </button>
              </div>
              <p aria-live="polite" className="min-h-[1.25em] text-[12px] font-semibold" style={{ color: ACCENT_TEXT }}>
                {submittedCount !== null ? (
                  <>
                    <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                    You&apos;re set — we&apos;ll email you if the count moves past {submittedCount}.
                  </>
                ) : null}
              </p>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
