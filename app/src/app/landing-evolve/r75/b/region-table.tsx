"use client";

import { Check, Circle } from "lucide-react";
import Reveal from "./reveal";
import { CATEGORY_LABEL, REGIONS, demandLabel } from "./data";

type RegionTableProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * A second, independent way to drive the same selection the map controls — picking a row here
 * updates the hero's panel exactly as clicking the region would, because both write to the one
 * piece of state the route keeps.
 */
export default function RegionTable({ selectedId, onSelect }: RegionTableProps) {
  return (
    <section id="region-table" className="bg-zinc-50 py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
            02 — How the map prices things
          </p>
          <h2 className="mt-3 max-w-xl text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-zinc-900">
            The same seven numbers, as a table
          </h2>
          <p className="mt-3 max-w-[30rem] text-[16px] font-normal leading-[1.6] text-zinc-700">
            Every region on the hero map reads straight from this row. Select one here and the
            map above updates to match — there is only one copy of this data on the page.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">
              Average resale price, days to sell, and demand index for {CATEGORY_LABEL} in each
              of the seven service regions. Activate a row&rsquo;s select button to update the
              map above.
            </caption>
            <colgroup>
              <col style={{ width: "10%" }} />
              <col style={{ width: "30%" }} />
              <col style={{ width: "20%" }} />
              <col style={{ width: "20%" }} />
              <col style={{ width: "20%" }} />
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
                  Region
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Avg price
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Days to sell
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600"
                >
                  Demand
                </th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((region) => {
                const isSelected = region.id === selectedId;
                return (
                  <tr
                    key={region.id}
                    className={[
                      "border-b border-zinc-100 last:border-b-0",
                      isSelected ? "bg-rose-50" : "bg-white",
                    ].join(" ")}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`Select ${region.name}${isSelected ? ", currently selected" : ""}`}
                        onClick={() => onSelect(region.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                      >
                        {isSelected ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-zinc-900">
                      {region.name}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold tabular-nums text-zinc-900">
                      ${region.avgPriceUsd}
                    </td>
                    <td className="px-4 py-3 text-sm font-normal tabular-nums text-zinc-700">
                      {region.daysToSell} days
                    </td>
                    <td className="px-4 py-3 text-sm font-normal text-zinc-700">
                      {demandLabel(region.demandScore)}{" "}
                      <span className="tabular-nums text-zinc-600">
                        ({region.demandScore}/100)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}
