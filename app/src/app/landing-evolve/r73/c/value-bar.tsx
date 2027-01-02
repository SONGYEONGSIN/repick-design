import { Crown } from "lucide-react";
import { bestValueAmong, LISTINGS, valueScore } from "./data";

// The bar widths are scored out of 100 by construction (see data.ts), so a plain percentage width
// is an honest read of the score — no separate "max observed" rescaling that would make two
// different checked sets look falsely comparable to each other.
export function ValueBar({ checkedIds }: { checkedIds: string[] }) {
  const checked = LISTINGS.filter((l) => checkedIds.includes(l.id));
  const { listing: best, score: bestScore } = bestValueAmong(checkedIds);
  const showBest = checked.length > 1;

  return (
    <div className="mt-10 rounded-2xl border border-zinc-800 bg-[#111116] p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
        Fig. 03 — Live value score, checked listings only
      </p>
      <div className="mt-4 space-y-3">
        {checked.map((listing) => {
          const score = valueScore(listing);
          const isBest = showBest && listing.id === best.id;
          return (
            <div key={listing.id} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm font-semibold text-zinc-100">{listing.title}</span>
                <span className="tabular-nums shrink-0 text-sm font-extrabold text-white">
                  {score}
                  <span className="text-xs font-normal text-zinc-400">/100</span>
                </span>
              </div>
              <div
                role="img"
                aria-label={`${listing.title} scores ${score} out of 100 on value`}
                className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-zinc-900"
              >
                <div
                  className={`h-full rounded-full ${isBest ? "bg-[#026DA8]" : "bg-zinc-600"}`}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="tabular-nums mt-5 flex items-center gap-2 text-sm font-semibold text-zinc-50">
        <Crown aria-hidden="true" className="h-4 w-4 shrink-0 text-[#38BDF8]" />
        Best value right now: {best.title} at {bestScore}/100.
      </p>
    </div>
  );
}
