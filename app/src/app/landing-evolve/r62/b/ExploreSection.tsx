import { ListingCard } from "./ListingCard";
import type { MatchState } from "./model";
import { BORDER, EYEBROW, FG, HEADING_TRACKING, MUTED, PROSE_WIDTH_COLUMN } from "./tokens";

interface ExploreSectionProps {
  state: MatchState;
}

/**
 * Below the fold: the SAME `state` object the Hero built from `deriveMatchState` — not a second
 * literal — rendered as a full result grid, so the ranges set in the Hero keep shaping the page
 * as the visitor scrolls, not just inside the device itself.
 */
export function ExploreSection({ state }: ExploreSectionProps) {
  return (
    <section id="explore" className="border-t px-4 py-12 sm:px-8 sm:py-16 lg:px-12" style={{ borderColor: BORDER }}>
      <div className="max-w-[1180px]">
        <p className={EYEBROW} style={{ color: MUTED }}>
          Full result
        </p>
        <h2 className={`mt-2 text-[26px] font-extrabold ${HEADING_TRACKING} tabular-nums sm:text-[32px]`} style={{ color: FG }}>
          {state.countLabel} your current ranges
        </h2>
        <p className={`mt-2 text-[14px] font-normal leading-[1.55] ${PROSE_WIDTH_COLUMN}`} style={{ color: MUTED }}>
          Everything below clears both brushes above &mdash; the price ceiling and the battery
          floor &mdash; at once.
        </p>

        <div className="mt-6" aria-live="polite">
          {state.filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {state.filtered.slice(0, 8).map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <p className="text-[14px] font-normal" style={{ color: MUTED }}>
              Nothing clears both ranges right now &mdash; widen the price range or lower the
              battery floor above.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
