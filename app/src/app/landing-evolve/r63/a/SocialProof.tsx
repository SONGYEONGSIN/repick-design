import { Quote } from "lucide-react";
import { COLOR } from "./theme";

const STATS: { value: string; label: string }[] = [
  { value: "12,400", label: "bundles built this quarter" },
  { value: "4.8/5", label: "average buyer rating across 2,900 reviews" },
  { value: "98%", label: "of verified sellers respond within a day" },
];

const QUOTES: { quote: string; name: string; role: string }[] = [
  {
    quote:
      "I added the case and the extra battery, watched the discount climb, then backed the case out again when the total crossed my budget. That kind of control is rare on a resale site.",
    name: "Dana R.",
    role: "Verified buyer",
  },
  {
    quote:
      "The receipt matched the checkout total to the cent. No surprise fee showed up between the bundle builder and the order confirmation.",
    name: "Marcus T.",
    role: "Verified buyer",
  },
];

/**
 * Section 4 — social proof. Stats are tabular-nums, fixed figures (no live derivation claimed
 * here — only the hero's invoice is live); quotes carry the `Quote` glyph as the section's
 * editorial texture, coloured `COLOR.muted` (7.66:1 against canvas) rather than dimmed with
 * `opacity`, consistent with how the ghost numeral is handled in `ValueProps`.
 */
export function SocialProof() {
  return (
    <section
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      style={{ backgroundColor: COLOR.surface, borderTop: `1px solid ${COLOR.border}`, borderBottom: `1px solid ${COLOR.border}` }}
      aria-labelledby="proof-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.28em", fontWeight: 600 }}>
          SOCIAL PROOF
        </p>
        <h2
          id="proof-heading"
          className="mt-2 text-2xl lg:text-3xl"
          style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, fontWeight: 800, letterSpacing: "-0.02em" }}
        >
          Buyers check the math, then trust it
        </h2>

        <div className="mt-8 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 rounded-xl p-4"
              style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
            >
              <p className="text-2xl tabular-nums" style={{ color: COLOR.ink, fontWeight: 800 }}>
                {stat.value}
              </p>
              <p className="mt-1 text-[12px] leading-snug" style={{ color: COLOR.muted }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          {QUOTES.map((item) => (
            <figure
              key={item.name}
              className="min-w-0 rounded-xl p-4"
              style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
            >
              <Quote aria-hidden="true" size={22} style={{ color: COLOR.muted }} />
              <blockquote className="mt-2 max-w-[30.75rem] text-sm leading-relaxed" style={{ color: COLOR.fgSoft }}>
                {item.quote}
              </blockquote>
              <figcaption className="mt-3 text-[12px]" style={{ color: COLOR.muted }}>
                <span style={{ color: COLOR.ink, fontWeight: 600 }}>{item.name}</span> · {item.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
