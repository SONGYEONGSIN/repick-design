import { Calculator, ShieldCheck, Tag, type LucideIcon } from "lucide-react";
import { COLOR } from "./theme";

type Part = { numeral: string; icon: LucideIcon; term: string; body: string };

const PARTS: Part[] = [
  {
    numeral: "01",
    icon: Calculator,
    term: "Transparent math",
    body: "Every discount on this page traces back to one published formula — how many kinds of parts you bundled, and how many units of each — not a black-box percentage.",
  },
  {
    numeral: "02",
    icon: ShieldCheck,
    term: "Verified before it's listed",
    body: "An AI inspection pass assigns the condition grade and seller-verification badge you see on every listing, before it ever reaches the bundle builder above.",
  },
  {
    numeral: "03",
    icon: Tag,
    term: "Priced to the item, not the shelf",
    body: "The savings figure updates with your actual selection, line by line, so the number at checkout is the same number you watched build on the page.",
  },
];

/**
 * Section 3 — "Value, in 3 parts." Each part is a `dt`/`dd` pair, both DIRECT children of the
 * same `dl > div` group (the icon lives inside `dt`, per the repo's definition-list convention).
 * The small tracked numeral is a separate decorative sibling of that pair, not a 4th child
 * breaking the dt/dd-direct-children rule.
 *
 * The numeral is sized and weighted as a LABEL (28px/600, +0.12em tracking) rather than as an
 * oversized ghost numeral competing with the heading — `COLOR.muted` already clears 7.66:1
 * against the canvas at any size, so there was no contrast reason to shrink it, only a
 * hierarchy one: at 80px/800 it was reading as a second headline, not a caption.
 */
export function ValueProps() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="value-heading">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.28em", fontWeight: 600 }}>
          VALUE, IN THREE PARTS
        </p>
        <h2
          id="value-heading"
          className="mt-2 max-w-[22ch] text-2xl lg:text-3xl"
          style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, fontWeight: 800, letterSpacing: "-0.02em" }}
        >
          The number you watch build is the number you pay
        </h2>

        <dl className="mt-10 grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {PARTS.map((part) => {
            const Icon = part.icon;
            return (
              <div key={part.numeral} className="min-w-0">
                <p
                  aria-hidden="true"
                  className="select-none text-[28px] tabular-nums"
                  style={{ color: COLOR.muted, letterSpacing: "0.12em", fontWeight: 600 }}
                >
                  {part.numeral}
                </p>
                <dt className="mt-2 flex min-w-0 items-center gap-2">
                  <Icon size={16} aria-hidden="true" style={{ color: COLOR.accentText }} />
                  <span className="text-[15px]" style={{ color: COLOR.ink, fontWeight: 600 }}>
                    {part.term}
                  </span>
                </dt>
                <dd className="mt-2 max-w-[30.75rem] text-sm leading-relaxed" style={{ color: COLOR.fgSoft }}>
                  {part.body}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
