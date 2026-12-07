import { Quote } from "lucide-react";
import { TESTIMONIALS } from "./data";
import { ACCENT_TINT, BORDER, CAPTION, FG, MUTED, PROSE_WIDTH_QUOTE, SURFACE } from "./tokens";

/**
 * Fixed snapshot — these three quotes and the rating line never change with the trust score
 * above; said explicitly below so it never reads as "everything on this page is live."
 */
export function SocialProof() {
  return (
    <section id="proof" className="px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="max-w-[1180px]">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className={CAPTION} style={{ color: MUTED }}>
              Who&apos;s run the checklist
            </p>
            <h2 className="mt-2 text-[clamp(1.6rem,2.8vw+0.8rem,2.3rem)] font-extrabold tracking-[-0.02em]" style={{ color: FG }}>
              Buyers who opened every check
            </h2>
          </div>
          <p className="text-[13px] font-normal tabular-nums" style={{ color: MUTED }}>
            4.8 avg. rating · 6,140 checklists opened
          </p>
        </div>
        <p className="mt-1 text-[12.5px] font-normal" style={{ color: MUTED }}>
          A fixed snapshot from last quarter&apos;s reviews — not affected by the score you build above.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.handle}
              className="flex min-w-0 flex-col rounded-2xl p-5"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE }}
            >
              <Quote className="h-5 w-5" style={{ color: ACCENT_TINT }} aria-hidden="true" />
              <blockquote className={`mt-3 flex-1 text-[14.5px] font-normal leading-[1.6] ${PROSE_WIDTH_QUOTE}`} style={{ color: MUTED }}>
                {t.quote}
              </blockquote>
              <figcaption className="mt-4 text-[13px] font-semibold" style={{ color: FG }}>
                {t.name}
                <span className="ml-1.5 font-normal" style={{ color: MUTED }}>
                  {t.handle}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
