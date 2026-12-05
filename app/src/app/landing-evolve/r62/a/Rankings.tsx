import Image from "next/image";
import { COLOR } from "./theme";
import type { RankedListing } from "./data";

/**
 * All 4 catalog listings, reranked live by the current stack. Reads directly off the `ranked`
 * array `deriveRanking(order)` returns in LandingShell — the same function and the same call
 * Hero and ClosingCTA use, just the full list instead of only the winner.
 */
export function Rankings({ ranked }: { ranked: RankedListing[] }) {
  return (
    <section
      id="rankings"
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      style={{ backgroundColor: COLOR.surface, borderTop: `1px solid ${COLOR.border}`, borderBottom: `1px solid ${COLOR.border}` }}
      aria-labelledby="rankings-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          LIVE, FOR YOUR CURRENT STACK
        </p>
        <h2
          id="rankings-heading"
          className="mt-2 text-2xl font-extrabold lg:text-3xl"
          style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, letterSpacing: "-0.02em" }}
        >
          All four listings, reranked
        </h2>

        <ol className="mt-8 flex min-w-0 list-none flex-col gap-3">
          {ranked.map((listing) => (
            <li key={listing.id} className="min-w-0">
              <div
                className="flex min-w-0 items-center gap-3 rounded-xl p-3"
                style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
              >
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold tabular-nums"
                  style={{
                    backgroundColor: listing.rank === 1 ? COLOR.accentStrong : COLOR.surfaceAlt,
                    color: listing.rank === 1 ? "#FFFFFF" : COLOR.fgSoft,
                  }}
                >
                  {listing.rank}
                </span>
                <div
                  className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg"
                  style={{ backgroundColor: COLOR.surfaceAlt, aspectRatio: "1 / 1" }}
                >
                  <Image src={listing.image} alt={listing.imageAlt} fill sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold" style={{ color: COLOR.ink }}>
                    <span className="sr-only">Rank {listing.rank}: </span>
                    {listing.title}
                  </h3>
                  <p className="truncate text-xs" style={{ color: COLOR.muted }}>
                    {listing.subtitle}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-extrabold" style={{ color: COLOR.accentStrong }}>
                    {listing.matchPct}%
                  </p>
                  <p className="text-[10px]" style={{ color: COLOR.muted }}>
                    match
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
