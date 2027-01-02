"use client";

import { ArrowRight } from "lucide-react";
import { AXIS_CTA_COPY, PERSONAS, primaryAxisForPersona, type PersonaId } from "./data";
import { ACCENT, EYEBROW, FOCUS_RING, INK, MUTED_BODY, PROSE } from "./tokens";

interface ClosingCtaProps {
  personaId: PersonaId;
}

/** Reads the same lifted `personaId` state the hero's tabs write to — nothing here is a second,
 *  independent guess at which persona is active. */
export function ClosingCta({ personaId }: ClosingCtaProps) {
  const persona = PERSONAS.find((p) => p.id === personaId)!;
  const axis = primaryAxisForPersona(personaId);

  return (
    <section className="border-t border-zinc-200 bg-white px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <p className={EYEBROW} style={{ color: ACCENT }}>
          Right now, for you
        </p>
        <h2
          className="mt-3 max-w-2xl text-[clamp(1.6rem,1.1rem+1.8vw,2.5rem)] font-extrabold leading-tight tracking-[-0.02em]"
          style={{ color: INK }}
        >
          That&rsquo;s what{" "}
          <span style={{ color: ACCENT }}>&ldquo;{persona.label}&rdquo;</span> means on Rareform.
        </h2>
        <p className={`${PROSE} mt-4 text-base leading-[1.6] ${MUTED_BODY}`}>
          We&rsquo;re weighting {AXIS_CTA_COPY[axis]} across the four pairs up top right now.
          Flip the tab back to see a different lens take over the exact same listings.
        </p>
        <a
          href="#grading-steps"
          className={`mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition-transform motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
          style={{ backgroundColor: ACCENT }}
        >
          Browse the graded floor
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
