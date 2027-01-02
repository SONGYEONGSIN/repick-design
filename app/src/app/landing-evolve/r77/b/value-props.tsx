"use client";

import type { ReactNode } from "react";
import { Gauge, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "./reveal";
import { profileSentence, type TasteProfile } from "./data";
import { ACCENT, EYEBROW, INK, PROSE_VALUE } from "./tokens";

interface ValuePropsProps {
  profile: TasteProfile;
}

// The brief's heaviest requirement lives here: the third pillar below isn't static copy about
// "personalization" in the abstract — its body paragraph quotes `profileSentence(profile)`
// directly, the same string rendered in the hero's Tally panel. Swipe a different card above and
// this section's text changes too, on the same render, because it reads the same prop.
export function ValueProps({ profile }: ValuePropsProps) {
  const sentence = profileSentence(profile);

  return (
    <section className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            03 / 05 &middot; how matching works
          </p>
          <h2
            className="mt-3 max-w-xl text-[clamp(1.8rem,1.3rem+2vw,2.3rem)]"
            style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 800, letterSpacing: "-0.015em", color: INK }}
          >
            Three signals, one match score.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          <Reveal>
            <Pillar
              icon={<Sparkles className="h-5 w-5" aria-hidden="true" style={{ color: ACCENT }} />}
              title="AI match reasoning"
            >
              Every listing carries the exact reasons it was surfaced for you &mdash; saved size,
              price ceiling, condition floor &mdash; shown as plain tags, not a hidden score.
            </Pillar>
          </Reveal>

          <Reveal delay={0.06}>
            <Pillar
              icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" style={{ color: ACCENT }} />}
              title="Graded, not guessed"
            >
              A repick inspector or a verified seller checks every piece against a fixed rubric
              before it lists, so the grade on the card is an inspection, not an adjective.
            </Pillar>
          </Reveal>

          <Reveal delay={0.12}>
            <Pillar
              icon={<Gauge className="h-5 w-5" aria-hidden="true" style={{ color: ACCENT }} />}
              title="Calibrated by you"
            >
              {sentence} That reading comes straight from the deck above &mdash; swipe one more
              card and this line changes with it.
            </Pillar>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Pillar({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200">{icon}</div>
      <h3 className="mt-4 text-[17px] font-extrabold" style={{ color: INK }}>
        {title}
      </h3>
      <p className={`mt-2 text-[15px] font-normal leading-[1.6] text-zinc-600 ${PROSE_VALUE}`}>{children}</p>
    </div>
  );
}
