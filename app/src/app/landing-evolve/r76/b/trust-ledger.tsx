"use client";

import { Check, Circle } from "lucide-react";
import Reveal from "./reveal";
import { CATEGORY_LABEL, LISTINGS, trustTier } from "./data";

type TrustLedgerProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * A second way into the same selection the graph controls — picking a row here updates the
 * hero's panel exactly as tapping a node would, since both write to the one state value the
 * route holds. The bar beside each number is decorative support for the printed figure, never
 * the only way the weight is communicated.
 */
export default function TrustLedger({ selectedId, onSelect }: TrustLedgerProps) {
  return (
    <section id="trust-ledger" className="bg-zinc-50 py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p
            style={{ letterSpacing: "0.16em" }}
            className="text-xs font-semibold uppercase text-zinc-600"
          >
            02 — What the thickness means
          </p>
          <h2 className="mt-3 max-w-xl text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-zinc-900">
            Every edge weight, spelled out as a number
          </h2>
          <p className="mt-3 max-w-[30rem] text-[16px] font-normal leading-[1.6] text-zinc-700">
            {CATEGORY_LABEL}. Select a row and the network above redraws around it — there is
            only one copy of this data on the page, read by both views.
          </p>
        </Reveal>

        <Reveal
          delay={0.08}
          className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white"
        >
          <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed border-collapse text-left">
            <caption className="sr-only">
              Trust weight, checks passed, and match percentage for each of Nova Timepieces&rsquo;
              five listings. Activate a row&rsquo;s select button to update the network above.
            </caption>
            <colgroup>
              <col style={{ width: "9%" }} />
              <col style={{ width: "27%" }} />
              <col style={{ width: "32%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Select</span>
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Listing
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Trust weight
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Checks
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Match
                </th>
              </tr>
            </thead>
            <tbody>
              {LISTINGS.map((listing) => {
                const isSelected = listing.id === selectedId;
                return (
                  <tr
                    key={listing.id}
                    className={[
                      "border-b border-zinc-100 last:border-b-0",
                      isSelected ? "bg-[#EEEAFB]" : "bg-white",
                    ].join(" ")}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Select ${listing.name}${isSelected ? ", currently selected" : ""}`}
                        onClick={() => onSelect(listing.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#4338CA] transition-colors hover:bg-[#EEEAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
                      >
                        {isSelected ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-zinc-900">
                      {listing.name}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-full max-w-[7rem] overflow-hidden rounded-full bg-zinc-200">
                          <div
                            className="h-full rounded-full bg-[#4338CA]"
                            style={{ width: `${listing.trustWeight}%` }}
                          />
                        </div>
                        <span className="text-sm font-normal tabular-nums text-zinc-700">
                          {listing.trustWeight}/100
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-normal tabular-nums text-zinc-700">
                      {listing.checklist.length}{" "}
                      <span className="text-zinc-500">({trustTier(listing.trustWeight)})</span>
                    </td>
                    <td className="px-4 py-3 text-sm font-normal tabular-nums text-zinc-700">
                      {listing.matchPercent}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
