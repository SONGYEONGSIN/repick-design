"use client";

import { Check, Crown, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  bestValueAmong,
  discountPct,
  LISTINGS,
  MAX_COMPARE,
  MIN_COMPARE,
  SPEC_ROWS,
  type Listing,
} from "./data";
// Numeric rows get tabular-nums so the digits line up column to column; the two word rows
// (condition grade, seller verification) are left out of that set on purpose.
const NUMERIC_ROW_KEYS = new Set(["price", "retail", "discount", "range", "battery", "motor", "match"]);

function Checkbox({
  listing,
  checked,
  disabled,
  onToggle,
}: {
  listing: Listing;
  checked: boolean;
  disabled: boolean;
  onToggle: (id: string) => void;
}) {
  const discount = discountPct(listing);
  return (
    <label
      // Disabled state is signalled by cursor + the border never reaching the checked accent
      // color + removal from tab order (native to a disabled input) + the live message below the
      // grid — deliberately NOT by opacity. An opacity dim here composites the label's own
      // zinc-400 subtext down to roughly 2.6:1 against its own dimmed card background, well under
      // even the 3:1 floor; this state never shows on first paint so the gate's contrast scan
      // can't catch it, which is exactly why it has to be caught by hand instead.
      className={`flex min-w-0 items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
        checked ? "border-[#026DA8] bg-[#026DA8]/10" : "border-zinc-800 bg-[#111116]"
      } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        className={`peer sr-only`}
        checked={checked}
        disabled={disabled}
        onChange={() => onToggle(listing.id)}
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#38BDF8] ${
          checked ? "border-[#026DA8] bg-[#026DA8]" : "border-zinc-600 bg-transparent"
        }`}
      >
        {checked ? <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-zinc-50">{listing.title}</span>
        <span className="tabular-nums block text-xs font-normal text-zinc-400">
          ${listing.price.toLocaleString()} &middot; {listing.matchPct}% match &middot; {discount}% off
        </span>
      </span>
    </label>
  );
}

export function CompareControls({
  checkedIds,
  onToggle,
}: {
  checkedIds: string[];
  onToggle: (id: string) => void;
}) {
  const atMax = checkedIds.length >= MAX_COMPARE;

  let message = "";
  if (atMax) {
    message = `Showing the maximum of ${MAX_COMPARE} listings — uncheck one to add another.`;
  } else if (checkedIds.length <= MIN_COMPARE) {
    message = "At least one listing has to stay checked.";
  }

  return (
    <fieldset>
      <legend className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#38BDF8]">
        Choose up to {MAX_COMPARE} listings to compare
      </legend>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {LISTINGS.map((listing) => {
          const checked = checkedIds.includes(listing.id);
          const disabled = (!checked && atMax) || (checked && checkedIds.length <= MIN_COMPARE);
          return (
            <Checkbox
              key={listing.id}
              listing={listing}
              checked={checked}
              disabled={disabled}
              onToggle={onToggle}
            />
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-4 text-xs font-normal text-zinc-400">
        {message}
      </p>
    </fieldset>
  );
}

function VerificationCell({ listing }: { listing: Listing }) {
  return listing.verified ? (
    <span className="inline-flex items-center gap-1.5 text-zinc-100">
      <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#38BDF8]" />
      Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-zinc-300">
      <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5 text-zinc-300" />
      Pending
    </span>
  );
}

export function CompareTable({ checkedIds }: { checkedIds: string[] }) {
  const checked = LISTINGS.filter((l) => checkedIds.includes(l.id));
  const { listing: best } = bestValueAmong(checkedIds);
  const showBest = checked.length > 1;
  const colPct = checked.length > 0 ? (100 - 24) / checked.length : 76;

  const captionText = `Spec comparison for ${checked.length} of 5 listings, currently checked above.`;

  return (
    <div className="mt-8">
      {/* Desktop/tablet: a real table, fixed layout so the column count never forces a scrollbar. */}
      <table className="hidden w-full table-fixed border-collapse md:table">
        <caption className="mb-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
          Fig. 02 — {captionText}
        </caption>
        <colgroup>
          <col style={{ width: "24%" }} />
          {checked.map((listing) => (
            <col key={listing.id} style={{ width: `${colPct}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-zinc-800">
            <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-[0.1em] text-zinc-400">
              Spec
            </th>
            {checked.map((listing) => {
              const isBest = showBest && listing.id === best.id;
              return (
                <th
                  key={listing.id}
                  scope="col"
                  // font-semibold here isn't decorative — th has no reset in this Tailwind build,
                  // so without it the browser's default bold (700) would sit on an element that
                  // technically renders no text of its own, but still shows up when the weights
                  // gate measures every element rather than only ones with a direct text node.
                  className={`px-3 py-3 text-left align-bottom font-semibold ${isBest ? "bg-[#026DA8]/10" : ""}`}
                >
                  <span className="block truncate text-sm font-semibold text-zinc-50">{listing.title}</span>
                  {isBest ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#026DA8]/20 px-2 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
                      <Crown aria-hidden="true" className="h-3 w-3" />
                      Best value
                    </span>
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {SPEC_ROWS.map((row) => (
            <tr key={row.key} className="border-b border-zinc-900">
              <th
                scope="row"
                className="px-3 py-2.5 text-left text-xs font-semibold text-zinc-400"
              >
                {row.label}
              </th>
              {checked.map((listing) => {
                const isBest = showBest && listing.id === best.id;
                return (
                  <td
                    key={listing.id}
                    className={`px-3 py-2.5 text-sm font-normal text-zinc-100 ${
                      NUMERIC_ROW_KEYS.has(row.key) ? "tabular-nums" : ""
                    } ${isBest ? "bg-[#026DA8]/10" : ""}`}
                  >
                    {row.key === "verified" ? <VerificationCell listing={listing} /> : row.render(listing)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile: the same data as stacked definition lists, one per checked listing. No
          overflow-x-auto anywhere near this — a sideways-scrolling spec table on a phone is exactly
          the failure mode the column cap exists to avoid. */}
      <div className="space-y-5 md:hidden">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
          Fig. 02 — {captionText}
        </p>
        {checked.map((listing) => {
          const isBest = showBest && listing.id === best.id;
          return (
            <section
              key={listing.id}
              className={`min-w-0 rounded-xl border p-4 ${
                isBest ? "border-[#026DA8] bg-[#026DA8]/10" : "border-zinc-800 bg-[#111116]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-sm font-semibold text-zinc-50">{listing.title}</h3>
                {isBest ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#026DA8]/20 px-2 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
                    <Crown aria-hidden="true" className="h-3 w-3" />
                    Best value
                  </span>
                ) : null}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                {SPEC_ROWS.map((row) => (
                  <div key={row.key} className="min-w-0">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                      {row.label}
                    </dt>
                    <dd
                      className={`mt-0.5 truncate text-sm font-normal text-zinc-100 ${
                        NUMERIC_ROW_KEYS.has(row.key) ? "tabular-nums" : ""
                      }`}
                    >
                      {row.key === "verified" ? <VerificationCell listing={listing} /> : row.render(listing)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
    </div>
  );
}
