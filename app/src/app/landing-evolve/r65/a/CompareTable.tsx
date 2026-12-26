"use client";

import { Check, ShieldCheck, ShieldQuestion, ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  LISTINGS,
  ROWS,
  bestIdsForRow,
  discountPercent,
  type Listing,
} from "./data";

/**
 * The hero's live device: a spec/diff table that adds or drops a column the instant a listing is
 * (de)selected, with a per-row "best value" marker recomputed for whichever subset is on screen.
 * Rendered as a real <table> inside a horizontally-scrolling strip rather than stacked cards —
 * at 390px that keeps total height low enough to clear the hero-fold budget, which a vertically
 * stacked card-per-listing layout could not do with four columns. The first column stays
 * `sticky left-0` so row labels never scroll out of view while swiping through columns.
 */
export function CompareTable({ selectedIds }: { selectedIds: string[] }) {
  const [showShipping, setShowShipping] = useState(false);

  // Keep catalog order, not selection order, so columns never jump around as picks toggle.
  const selected = LISTINGS.filter((l) => selectedIds.includes(l.id));
  // The shipping row always renders (so the toggle's aria-controls id always resolves to a real
  // element) and is only visually hidden — display:none also removes it from the a11y tree,
  // which is the correct state for a collapsed disclosure region.

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white">
      <div className="overflow-x-auto overscroll-x-contain rounded-t-2xl">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Side-by-side comparison of {selected.length} selected listings across price, AI
            match, condition, verification, discount and shipping.
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 w-[104px] min-w-[104px] bg-zinc-50 px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 border-b border-zinc-200"
              >
                Compare
              </th>
              {selected.map((l) => (
                <th
                  key={l.id}
                  scope="col"
                  className="min-w-[118px] bg-zinc-50 px-3 py-2.5 border-b border-zinc-200 border-l border-zinc-200"
                >
                  <span className="block text-[13px] font-bold leading-tight text-zinc-900">
                    {l.name}
                  </span>
                  <span className="block text-[10px] font-normal text-zinc-500">
                    {l.category}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const bestIds = bestIdsForRow(row.key, selected);
              const isShipping = row.key === "shipping";
              return (
                <tr
                  key={row.key}
                  id={isShipping ? "compare-shipping-row" : undefined}
                  className={
                    "border-b border-zinc-100 last:border-b-0 " +
                    (isShipping && !showShipping ? "hidden" : "")
                  }
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 w-[104px] min-w-[104px] bg-white px-3 py-2.5 text-[12px] font-medium text-zinc-600 border-r border-zinc-100"
                  >
                    {row.label}
                  </th>
                  {selected.map((l) => (
                    <td
                      key={l.id}
                      className={
                        "px-3 py-2.5 border-l border-zinc-100 align-top " +
                        (bestIds.has(l.id) ? "bg-teal-50" : "")
                      }
                    >
                      <Cell row={row.key} listing={l} isBest={bestIds.has(l.id)} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-zinc-200 px-3 py-1.5">
        <button
          type="button"
          onClick={() => setShowShipping((v) => !v)}
          aria-expanded={showShipping}
          aria-controls="compare-shipping-row"
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-zinc-600 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54]"
        >
          <ChevronDown
            aria-hidden="true"
            className={"size-3.5 transition-transform " + (showShipping ? "rotate-180" : "")}
          />
          {showShipping ? "Hide shipping" : "Show shipping too"}
        </button>
      </div>
    </div>
  );
}

function Cell({
  row,
  listing,
  isBest,
}: {
  row: (typeof ROWS)[number]["key"];
  listing: Listing;
  isBest: boolean;
}) {
  const bestBadge = isBest ? (
    <span className="mt-0.5 inline-flex items-center gap-0.5 rounded-full bg-teal-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
      <Check aria-hidden="true" className="size-2.5" />
      Best
    </span>
  ) : null;

  if (row === "price") {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[13px] font-bold tabular-nums text-zinc-900">
          ${listing.price.toLocaleString("en-US")}
        </span>
        {bestBadge}
      </div>
    );
  }
  if (row === "match") {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[13px] font-bold tabular-nums text-zinc-900">
          {listing.match}%
        </span>
        {bestBadge}
      </div>
    );
  }
  if (row === "grade") {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="inline-flex w-fit items-center rounded-md border border-zinc-300 px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-zinc-800">
          {listing.grade}
        </span>
        {bestBadge}
      </div>
    );
  }
  if (row === "verified") {
    return listing.verified ? (
      <div className="flex flex-col gap-0.5">
        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-zinc-800">
          <ShieldCheck aria-hidden="true" className="size-3.5 text-teal-700" />
          Verified
        </span>
        {bestBadge}
      </div>
    ) : (
      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-zinc-500">
        <ShieldQuestion aria-hidden="true" className="size-3.5 text-zinc-500" />
        Unverified
      </span>
    );
  }
  if (row === "discount") {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[13px] font-bold tabular-nums text-zinc-900">
          {discountPercent(listing)}% off
        </span>
        {bestBadge}
      </div>
    );
  }
  // shipping
  return listing.shipping === 0 ? (
    <div className="flex flex-col gap-0.5">
      <span className="text-[12px] font-bold text-zinc-900">Free</span>
      {bestBadge}
    </div>
  ) : (
    <span className="font-mono text-[12px] font-normal tabular-nums text-zinc-600">
      ${listing.shipping}
    </span>
  );
}
