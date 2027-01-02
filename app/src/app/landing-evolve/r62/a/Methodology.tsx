import { Quote } from "lucide-react";
import { COLOR } from "./theme";
import { FACTOR_KEYS } from "./data";

// 5! = 120. A fixed mathematical fact about a 5-item permutation, not a live-derived number, so
// it is computed once from the factor count rather than typed as a bare literal.
function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
const REACHABLE_STATES = factorial(FACTOR_KEYS.length);

/**
 * Editorial explainer section. Carries the ghost numeral and the quote glyph — both coloured
 * `COLOR.muted` (#71717A on #FFFFFF, 4.83:1) rather than dimmed with `opacity`, since reducing
 * opacity would also reduce the EFFECTIVE contrast axe measures; `aria-hidden` does not exempt
 * either element from the colour-contrast audit.
 */
export function Methodology() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="method-heading">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <Quote aria-hidden="true" size={40} className="mb-3" style={{ color: COLOR.muted }} />
            <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
              THE WEIGHTING
            </p>
            <h2
              id="method-heading"
              className="mt-3 text-2xl font-extrabold lg:text-3xl"
              style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, letterSpacing: "-0.02em" }}
            >
              Rank one is worth five. Rank five is worth one.
            </h2>
            <p className="mt-4 max-w-[48ch] text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Every position in your stack carries a fixed weight — a tabular{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.ink }}>
                5
              </span>{" "}
              points for whatever you put first, counting down to{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.ink }}>
                1
              </span>{" "}
              for whatever lands last. We multiply each listing&apos;s score on every factor by that
              factor&apos;s weight and sum the five — the same formula, run again, for every order you try.
            </p>
          </div>

          <div className="relative min-w-0 lg:col-span-7">
            <p
              aria-hidden="true"
              className="select-none text-[6.5rem] font-extrabold leading-none tabular-nums sm:text-[8rem] lg:text-[9.5rem]"
              style={{ color: COLOR.muted, letterSpacing: "-0.02em" }}
            >
              {REACHABLE_STATES}
            </p>
            <p
              className="mt-2 max-w-[42ch] text-[11px] leading-relaxed"
              style={{ color: COLOR.muted, letterSpacing: "0.16em" }}
            >
              FIG. 02 — FIVE PRIORITIES, FIVE FACTORIAL REACHABLE ORDERINGS. EACH ONE CAN HAND A DIFFERENT
              LISTING THE TOP SPOT.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
