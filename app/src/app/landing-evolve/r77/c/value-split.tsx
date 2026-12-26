import { Gauge, ShieldCheck, Sparkles } from "lucide-react";
import { ACCENT, ACCENT_SMALL, MUTED_TEXT, PROSE_VALUE_PILLAR } from "./tokens";
import { Reveal } from "./reveal";

const PILLARS = [
  {
    icon: Sparkles,
    stat: "12",
    statLabel: "branch outcomes",
    title: "Matching, not browsing",
    body: "The two questions in the hero feed a real decision table — your category picks the second question, and both answers together pick which listings and reasoning you see.",
  },
  {
    icon: Gauge,
    stat: "A–C",
    statLabel: "grade scale",
    title: "Condition, graded before listing",
    body: "Every item is inspected against a fixed rubric and assigned a letter grade up front, so the grade you see is the one it keeps — not a photo you have to interpret yourself.",
  },
  {
    icon: ShieldCheck,
    stat: "100%",
    statLabel: "sellers checked",
    title: "Verified sellers only",
    body: "A seller's badge reflects a completed identity and history check, re-run on a schedule — not a one-time signup box they ticked and never revisited.",
  },
] as const;

export function ValueSplit() {
  return (
    <section id="how-it-works" className="bg-[#FAFAFA] px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <p className="text-[13px] font-semibold tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
            How repick decides
          </p>
          <h2
            className="mt-2 max-w-[640px] text-[32px] font-extrabold leading-tight text-[#14120F] sm:text-[40px]"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            Three checks run before you ever see a listing.
          </h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 0.08}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "rgba(5, 150, 105, 0.08)" }}
                  >
                    <pillar.icon className="h-5 w-5" aria-hidden="true" style={{ color: ACCENT_SMALL }} />
                  </span>
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-[26px] font-extrabold" style={{ color: ACCENT }}>
                      {pillar.stat}
                    </span>
                    <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${MUTED_TEXT}`}>
                      {pillar.statLabel}
                    </span>
                  </span>
                </div>
                <h3 className="text-[18px] font-extrabold leading-snug text-[#14120F]">{pillar.title}</h3>
                <p className={`text-[14px] font-normal leading-relaxed ${MUTED_TEXT} ${PROSE_VALUE_PILLAR}`}>
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
