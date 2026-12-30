"use client";

import type { ReactNode } from "react";
import { BadgeCheck, Gauge, ShieldCheck, type LucideIcon } from "lucide-react";
import { Reveal } from "./Reveal";
import {
  CONDITION_CHIPS,
  URGENCY_CHIPS,
  gradeOf,
  labelOf,
  urgencyNote,
  DEFAULT_OFFER,
  type ChatState,
} from "./data";
import { ACCENT_PANEL, DISPLAY_FONT } from "./tokens";

function ValueCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-3xl border border-white/10 bg-[#141419] p-6">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C22] text-[#22C55E]">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <h3 className="text-[17px] font-bold text-[#F5F5F7]">{title}</h3>
      {children}
    </div>
  );
}

export function ValueSection({ state, offer }: { state: ChatState; offer: number | null }) {
  const isLive = offer !== null;
  const shown = offer ?? DEFAULT_OFFER;

  const liveSentence =
    isLive && state.condition && state.urgency
      ? `That's what repick offers for a ${labelOf(CONDITION_CHIPS, state.condition).toLowerCase()} bike, paid out ${labelOf(
          URGENCY_CHIPS,
          state.urgency
        ).toLowerCase()}.`
      : `A Grade B bike with no issues, sold within the week, nets $${shown} on repick — answer the three taps above to see your own number.`;

  return (
    <section id="value" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#22C55E]">
            Why it works
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[20ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            Three taps, no guessing.
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Reveal>
            <ValueCard icon={BadgeCheck} title="Grading is transparent">
              <ul className="flex flex-col gap-2 text-[15px] leading-[1.6] text-[#A1A1AA]">
                {CONDITION_CHIPS.map((c) => {
                  const g = gradeOf(c.id);
                  return (
                    <li key={c.id}>
                      <span className="font-semibold text-[#F5F5F7]">{c.label}</span> &rarr; Grade{" "}
                      {g.grade} ({g.gradeLabel})
                    </li>
                  );
                })}
              </ul>
            </ValueCard>
          </Reveal>

          <Reveal delay={0.08}>
            <ValueCard icon={ShieldCheck} title="Speed is yours to pick">
              <ul className="flex flex-col gap-2 text-[15px] leading-[1.6] text-[#A1A1AA]">
                {URGENCY_CHIPS.map((u) => (
                  <li key={u.id}>
                    <span className="font-semibold text-[#F5F5F7]">{u.label}</span> &mdash;{" "}
                    {urgencyNote(u.id)}
                  </li>
                ))}
              </ul>
            </ValueCard>
          </Reveal>

          <Reveal delay={0.16}>
            <div
              className="flex h-full flex-col gap-3 rounded-3xl border border-[#22C55E]/30 p-6"
              style={{ backgroundColor: ACCENT_PANEL }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C22] text-[#22C55E]">
                <Gauge className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#22C55E]">
                {isLive ? "Your live offer" : "Typical payout"}
              </p>
              <p
                style={DISPLAY_FONT}
                className="text-[44px] font-bold leading-none tracking-[-0.02em] text-[#F5F5F7] tabular-nums"
              >
                ${shown}
              </p>
              {/* No explicit max-width needed here: this card is one of
                  three in a 1180px/3 grid, so its own ~300px content box
                  (300/(0.44*14) ≈ 49 chars) already sits well under the cap —
                  short captions below the 65-char floor are expected
                  (design-principles §Spacing). */}
              <p className="text-[14px] leading-[1.6] text-[#A1A1AA]">{liveSentence}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
