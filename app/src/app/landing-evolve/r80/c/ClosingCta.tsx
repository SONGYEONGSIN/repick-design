"use client";

import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { echoSentence, type Aggregate } from "./data";
import { ACCENT, ACCENT_TINT, BORDER, FOCUS_RING, MUTED, PROSE_MD } from "./tokens";

export function ClosingCta({ aggregate }: { aggregate: Aggregate }) {
  return (
    <section id="sell" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[760px] text-center">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TINT, letterSpacing: "0.28em" }}>
            Ready when you are
          </p>
          <h2
            className="mt-3 text-[clamp(2rem,5vw,3.2rem)] font-extrabold leading-[1.06] tracking-[-0.02em] text-white"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            List it, and we verify it the same way.
          </h2>
          <p className={`mt-5 ${PROSE_MD} mx-auto text-base font-semibold leading-[1.6] text-white`} aria-live="polite">
            {echoSentence(aggregate)}
          </p>
          <p className={`mt-3 ${PROSE_MD} mx-auto text-sm font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Every listing you publish goes through the exact same grading and authentication the
            six cards above just walked you through — no separate &ldquo;premium&rdquo; tier for honest photos.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#verify"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT }}
            >
              List your first item
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal" style={{ color: MUTED }}>
              Free to list. We only take a cut when it sells.
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
