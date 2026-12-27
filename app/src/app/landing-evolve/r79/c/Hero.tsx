"use client";

import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Minus,
  Pin,
  PinOff,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Comparison, Listing } from "./data";
import { discountPercent, resaleMargin } from "./data";

function unsplash(photoId: string, width: number) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

function RowWinnerMark({ state }: { state: "win" | "lose" | "tie" }) {
  if (state === "tie") {
    return (
      <span className="inline-flex items-center gap-1 text-[#5B6168]">
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        Tie
      </span>
    );
  }
  if (state === "lose") {
    return <span className="text-[#5B6168]">—</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-[#0B0D10]">
      <Check className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
      Wins
    </span>
  );
}

function ThumbPin({
  listing,
  pinned,
  onToggle,
}: {
  listing: Listing;
  pinned: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pinned}
      onClick={() => onToggle(listing.id)}
      className={`flex w-[132px] shrink-0 flex-col items-start gap-2 rounded-2xl border p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
        pinned
          ? "border-[#0284C7] bg-[#EAF6FC]"
          : "border-[#E7E7E5] bg-white hover:border-[#B9BEC4]"
      }`}
    >
      <span className="relative block h-[96px] w-full overflow-hidden rounded-xl bg-[#F0F1F2]">
        <Image
          src={unsplash(listing.photoId, 300)}
          alt={listing.imageAlt}
          fill
          sizes="132px"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-[#0B0D10] shadow-sm"
        >
          {pinned ? (
            <Pin className="h-3.5 w-3.5 fill-current" strokeWidth={2.4} />
          ) : (
            <PinOff className="h-3.5 w-3.5" strokeWidth={2.4} />
          )}
        </span>
      </span>
      <span className="flex w-full flex-col gap-0.5">
        <span className="line-clamp-2 text-[13px] font-semibold leading-tight text-[#0B0D10]">
          {listing.name}
          <span className="sr-only">
            {pinned ? ", pinned for comparison" : ", tap to pin for comparison"}
          </span>
        </span>
        <span className="text-[11px] font-semibold tabular-nums text-[#0369A1]">
          {listing.matchPercent}% match
        </span>
      </span>
    </button>
  );
}

function ProofCard({ comparison }: { comparison: Comparison }) {
  const { winner, mode } = comparison;
  const discount = discountPercent(winner);
  const margin = resaleMargin(winner);

  return (
    <div
      id="proof"
      className="flex flex-col gap-4 rounded-3xl border border-[#E7E7E5] bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.03)]"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B6168]">
          {mode === "pair" ? "Comparison winner" : "Top AI match"}
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#0B0D10]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {winner.matchPercent}% match
        </span>
      </div>

      <div className="flex gap-3">
        <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F0F1F2]">
          <Image
            src={unsplash(winner.photoId, 240)}
            alt={winner.imageAlt}
            fill
            sizes="80px"
            className="object-cover"
          />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-[15px] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
            {winner.name}
          </p>
          <p className="text-[13px] text-[#5B6168]">{winner.brand}</p>
          <p className="text-[15px] font-extrabold tabular-nums text-[#0B0D10]">
            ${winner.price}
            <span className="ml-1.5 text-[12px] font-semibold tabular-nums text-[#5B6168] line-through">
              ${winner.originalPrice}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E7E5] bg-[#FAFAFA] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]">
          <BadgeCheck className="h-3 w-3 text-[#0369A1]" aria-hidden="true" />
          Grade {winner.conditionGrade} · {winner.conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E7E5] bg-[#FAFAFA] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]">
          <ShieldCheck className="h-3 w-3 text-[#0369A1]" aria-hidden="true" />
          {winner.verifiedSeller ? "Verified seller" : "Unverified seller"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E7E5] bg-[#FAFAFA] px-2 py-1 text-[11px] font-semibold tabular-nums text-[#0B0D10]">
          −{discount}% off retail
        </span>
      </div>

      <p className="border-t border-[#F0F1F2] pt-3 text-[12px] leading-[1.6] text-[#5B6168]">
        <span className="font-semibold text-[#0B0D10]">{winner.aiTag}.</span>{" "}
        Resold peers average{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          ${margin}
        </span>{" "}
        above this price.
      </p>
    </div>
  );
}

function DiffTable({ comparison }: { comparison: Comparison }) {
  const { a, b, rows, winner } = comparison;
  if (!b) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <Scale className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
        <p className="font-semibold text-[#0B0D10]">
          Overall winner:{" "}
          <span className="text-[#0369A1]">{winner.name}</span>
        </p>
      </div>

      <div className="relative overflow-x-auto rounded-2xl border border-[#E7E7E5] bg-white">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left text-[13px]">
          <caption className="sr-only">
            Spec comparison between {a.name} and {b.name}
          </caption>
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "33%" }} />
            <col style={{ width: "33%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-[#E7E7E5]">
              <th scope="col" className="px-4 py-3 font-semibold text-[#5B6168]">
                Spec
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-[#0B0D10]">
                {a.name}
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-[#0B0D10]">
                {b.name}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const aIsWinner = row.winner === "a";
              const bIsWinner = row.winner === "b";
              let aVal = "";
              let bVal = "";
              if (row.key === "price") {
                aVal = `$${a.price}`;
                bVal = `$${b.price}`;
              } else if (row.key === "condition") {
                aVal = `${a.conditionGrade} · ${a.conditionLabel}`;
                bVal = `${b.conditionGrade} · ${b.conditionLabel}`;
              } else if (row.key === "verified") {
                aVal = a.verifiedSeller ? "Verified" : "Unverified";
                bVal = b.verifiedSeller ? "Verified" : "Unverified";
              } else {
                aVal = `$${a.estimatedResaleValue}`;
                bVal = `$${b.estimatedResaleValue}`;
              }
              return (
                <tr key={row.key} className="border-b border-[#F0F1F2] last:border-0">
                  <th
                    scope="row"
                    className="px-4 py-3 font-semibold text-[#5B6168]"
                  >
                    {row.label}
                  </th>
                  <td
                    className={`px-4 py-3 tabular-nums ${
                      aIsWinner ? "bg-[#EAF6FC]" : ""
                    }`}
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[#0B0D10]">{aVal}</span>
                      <RowWinnerMark
                        state={row.winner === "tie" ? "tie" : aIsWinner ? "win" : "lose"}
                      />
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 tabular-nums ${
                      bIsWinner ? "bg-[#EAF6FC]" : ""
                    }`}
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[#0B0D10]">{bVal}</span>
                      <RowWinnerMark
                        state={row.winner === "tie" ? "tie" : bIsWinner ? "win" : "lose"}
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyCompareState({ comparison }: { comparison: Comparison }) {
  if (comparison.mode === "single") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#B9BEC4] bg-white px-5 py-4 text-[13px] text-[#3A3F45]">
        <Pin className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
        <p>
          <span className="font-semibold text-[#0B0D10]">
            {comparison.a.name}
          </span>{" "}
          is pinned. Tap one more thumbnail above to build the side-by-side
          comparison.
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#B9BEC4] bg-white px-5 py-4 text-[13px] text-[#3A3F45]">
      <Scale className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
      <p>
        Pin any two listings above to see a live spec-by-spec winner. Until
        then we show{" "}
        <span className="font-semibold text-[#0B0D10]">
          {comparison.winner.name}
        </span>
        , our single highest AI match.
      </p>
    </div>
  );
}

export function Hero({
  listings,
  pinnedIds,
  comparison,
  onTogglePin,
}: {
  listings: Listing[];
  pinnedIds: string[];
  comparison: Comparison;
  onTogglePin: (id: string) => void;
}) {
  return (
    <section id="top" className="relative bg-[#FAFAFA] pb-24 pt-16 md:pt-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#0369A1]">
              Secondhand, verified
            </p>
            <h1 className="mt-5 max-w-[640px] text-[clamp(2.75rem,2rem+4vw,5.25rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-[#0B0D10]">
              Pin two. See the better deal.
            </h1>
            <p className="mt-6 max-w-[34rem] text-[20px] leading-[1.6] text-[#3A3F45]">
              Tap any two listings below and repick lines up price, condition
              grade, seller verification, and resale value side by side —
              live, with a clear winner on every row.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#preview"
                className="inline-flex items-center gap-2 rounded-full bg-[#0B0D10] px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
              >
                Browse the catalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="text-[13px] tabular-nums text-[#5B6168]">
                {pinnedIds.length}/2 pinned right now
              </p>
            </div>
          </div>

          <div className="md:col-span-5">
            <ProofCard comparison={comparison} />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5B6168]">
              Pin any two to compare
            </h2>
          </div>

          <div
            className="relative flex gap-3 overflow-x-auto pb-1"
            role="group"
            aria-label="Listings available to pin for comparison"
          >
            {listings.map((listing) => (
              <ThumbPin
                key={listing.id}
                listing={listing}
                pinned={pinnedIds.includes(listing.id)}
                onToggle={onTogglePin}
              />
            ))}
          </div>

          <div aria-live="polite">
            {comparison.mode === "pair" ? (
              <DiffTable comparison={comparison} />
            ) : (
              <EmptyCompareState comparison={comparison} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
