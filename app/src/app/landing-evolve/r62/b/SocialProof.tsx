import { Quote } from "lucide-react";
import { BORDER, EYEBROW, FG, HEADING_TRACKING, MUTED, PROSE_WIDTH_QUOTE, STAT_LABEL } from "./tokens";

const STATS = [
  { label: "Sellers verified before listing", value: "100%" },
  { label: "Average AI match on accepted offers", value: "91%" },
  { label: "Median time to a cleared match", value: "3 min" },
];

/**
 * Static trust content -- not a brush-dependent number, so it is written as a plain literal here
 * rather than routed through `deriveMatchState`. The quote glyph is framed as repick's own product
 * principle, never attributed to a named individual, so it can't read as a fabricated review.
 */
export function SocialProof() {
  return (
    <section className="border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12" style={{ borderColor: BORDER }}>
      <div className="max-w-[1180px]">
        <p className={EYEBROW} style={{ color: MUTED }}>
          Why two ranges
        </p>

        <div className="mt-4 flex items-start gap-3">
          <Quote className="h-8 w-8 shrink-0" aria-hidden="true" style={{ color: MUTED }} />
          <p className={`text-[20px] font-semibold leading-[1.45] ${HEADING_TRACKING} ${PROSE_WIDTH_QUOTE} sm:text-[24px]`} style={{ color: FG }}>
            You shouldn&rsquo;t have to inspect forty listings to find one honest seller and one
            healthy battery.
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="min-w-0">
              <dt className={STAT_LABEL} style={{ color: MUTED }}>
                {stat.label}
              </dt>
              <dd className="mt-1 text-[28px] font-extrabold tabular-nums" style={{ color: FG }}>
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
