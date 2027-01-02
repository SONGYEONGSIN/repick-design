import { ShieldCheck, TrendingDown } from "lucide-react";
import { QUALIFIED_THRESHOLD, type ScoredListing } from "../data";

// Shared small presentational pieces. Colors are chosen, not reused by habit: #0F766E (teal-700)
// is the only fill that ever carries text, and white on it measures ~5.5:1 (AA body text); the
// unfilled accent reads ~10.6:1 against the page's #0B0B0F canvas as plain small text. Both
// numbers are logged in the candidate's vault note.

export function MatchScoreTag({ score }: { score: number }) {
  const qualified = score >= QUALIFIED_THRESHOLD;
  return (
    <span
      className={
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] " +
        (qualified ? "bg-[#0F766E] text-white" : "border border-white/15 text-[#2DD4BF]")
      }
    >
      {score}% match
    </span>
  );
}

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
      Grade {grade}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
      <ShieldCheck aria-hidden="true" className="size-3 text-[#2DD4BF]" />
      Verified seller
    </span>
  );
}

export function DiscountBadge({ discount }: { discount: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
      <TrendingDown aria-hidden="true" className="size-3 text-[#2DD4BF]" />
      {discount}% below retail
    </span>
  );
}

/** The AI-match-reasoning row: every tag a listing carries, lit up (filled, white text) when the
 *  current query hit it and dimmed (outlined) when it didn't — the chips themselves are the proof
 *  that a different query changes a different subset. */
export function ReasoningTags({ listing, limit }: { listing: ScoredListing; limit?: number }) {
  const tags = typeof limit === "number" ? listing.tags.slice(0, limit) : listing.tags;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => {
        const matched = listing.matchedTags.includes(tag);
        return (
          <li key={tag}>
            <span
              className={
                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] " +
                (matched ? "bg-[#0F766E] text-white" : "border border-white/10 text-[#A1A1AA]")
              }
            >
              {tag}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
