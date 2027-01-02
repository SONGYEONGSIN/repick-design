"use client";

import { ArrowRight, Target } from "lucide-react";
import { LISTINGS, PERSONAS, primaryAxisForPersona, AXIS_READOUT, type PersonaId } from "./data";
import { ACCENT, CAPTION, EYEBROW, FOCUS_RING, INK, MUTED_BODY, MUTED_CAPTION, PROSE } from "./tokens";
import { PersonaTabs } from "./persona-tabs";
import { ProductCard } from "./product-card";

interface HeroProps {
  personaId: PersonaId;
  onChangePersona: (id: PersonaId) => void;
}

export function Hero({ personaId, onChangePersona }: HeroProps) {
  const persona = PERSONAS.find((p) => p.id === personaId)!;
  const primaryAxis = primaryAxisForPersona(personaId);
  const panelId = "persona-proof-panel";

  return (
    <section className="border-b border-zinc-200 bg-white px-4 pt-8 pb-10 sm:px-8 sm:pt-10 sm:pb-12 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <p className={EYEBROW} style={{ color: ACCENT }}>
          Rareform — graded resale
        </p>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-5">
            <h1
              className="text-[clamp(2.1rem,1.1rem+4.2vw,3.6rem)] font-extrabold leading-[1.02]"
              style={{ color: INK }}
            >
              Same four pairs.
              <br />
              A different case for each of you.
            </h1>
            <p className={`${PROSE} mt-5 text-base leading-[1.6] ${MUTED_BODY}`}>
              Every pair on Rareform is graded once. What we surface about it next — condition,
              rarity, margin, how fast it moves — depends on who&rsquo;s reading the match. Switch
              persona and watch the same four listings get re-argued in real time.
            </p>
            <a
              href="#grading-steps"
              className={`mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition-transform motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT }}
            >
              See how grading works
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PersonaTabs activeId={personaId} onChange={onChangePersona} panelId={panelId} />
              <p
                className={`${CAPTION} inline-flex items-center gap-1.5 ${MUTED_CAPTION}`}
                aria-live="polite"
              >
                <Target className="h-3.5 w-3.5" style={{ color: ACCENT }} aria-hidden="true" />
                Optimized for: {AXIS_READOUT[primaryAxis]}
              </p>
            </div>

            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={`tab-${personaId}`}
              tabIndex={0}
              className={`mt-4 rounded-2xl ${FOCUS_RING}`}
            >
              <ul
                aria-label={`Matches re-argued for ${persona.label.toLowerCase()} buyers`}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {LISTINGS.map((listing, index) => (
                  <ProductCard key={listing.id} listing={listing} personaId={personaId} index={index} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
