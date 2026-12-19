import { Quote } from "lucide-react";
import { COLOR } from "./theme";

const STATS = [
  { value: "12,400", label: "Trades completed" },
  { value: "4.8/5", label: "Average buyer rating" },
  { value: "96%", label: "Sellers re-list within a year" },
] as const;

const QUOTES = [
  {
    quote:
      "I set my terms once and the eligible count just updated. No re-browsing the whole catalog by hand.",
    name: "Priya Nandan",
    role: "Buyer, electronics",
  },
  {
    quote:
      "Loosening my condition tags showed me exactly how many more listings opened up. That's rare in resale.",
    name: "Marcus Webb",
    role: "Buyer, furniture",
  },
] as const;

export function SocialProof() {
  return (
    <section
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      style={{ backgroundColor: COLOR.surface, borderTop: `1px solid ${COLOR.border}`, borderBottom: `1px solid ${COLOR.border}` }}
      aria-labelledby="proof-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          TRUSTED AT SCALE
        </p>
        <h2
          id="proof-heading"
          className="mt-2 text-2xl font-extrabold lg:text-3xl"
          style={{ fontFamily: "var(--font-display-mono)", color: COLOR.ink, letterSpacing: "-0.01em" }}
        >
          Buyers who set their own terms
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 rounded-xl p-4"
              style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
            >
              <p
                className="text-2xl font-extrabold tabular-nums"
                style={{ fontFamily: "var(--font-display-mono)", color: COLOR.ink, letterSpacing: "0.12em" }}
              >
                {stat.value}
              </p>
              <p className="mt-1 text-xs" style={{ color: COLOR.muted }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          {QUOTES.map((q) => (
            <figure
              key={q.name}
              className="min-w-0 rounded-xl p-4 lg:p-5"
              style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
            >
              <Quote aria-hidden="true" size={20} style={{ color: COLOR.muted }} />
              <blockquote className="mt-2 max-w-[430px] text-sm leading-relaxed sm:max-w-[493px]" style={{ color: COLOR.fgSoft }}>
                {q.quote}
              </blockquote>
              <figcaption className="mt-3 text-xs" style={{ color: COLOR.muted }}>
                <span className="font-semibold" style={{ color: COLOR.ink }}>
                  {q.name}
                </span>{" "}
                — {q.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
