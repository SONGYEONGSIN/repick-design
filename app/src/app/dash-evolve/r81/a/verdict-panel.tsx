"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Info } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { VARIANT_INFO, rulingsForVariant, scoreToBin, type Ruling, type Verdict } from "./data";
import { VerdictMark } from "./ui/badge";
import { Card, CardHeader } from "./ui/card";
import { SegmentedControl } from "./ui/segmented";
import { TabList, TabPanel } from "./ui/tabs";

type SortKey = "time" | "score";
type SortDir = "asc" | "desc";
type VerdictFilter = "all" | Verdict;

/**
 * Right pane. Two jobs: (1) a real sortable/filterable table of the focused
 * variant's recent rulings, and (2) a "Variant info" detail tab. Hovering or
 * focusing a table row calls `onRowTrace(binIndex | null)` — an EPHEMERAL,
 * narrow signal (just "which score bin does this row belong to") that the
 * parent forwards to the chart as `tracedBin`. It is a different variable
 * from the rail's `focusedId` (variant-rail.tsx): it never changes which
 * variant is loaded, never re-sorts or re-filters this table's own rows, and
 * clears itself on mouseleave/blur — a second, independently-scoped reaction
 * living entirely alongside the first, not threaded through it.
 *
 * The Verdict column itself is the fix this round turns on: it renders
 * `VerdictMark` (an icon-only ~24px chip, status word as sr-only text) rather
 * than a text pill, so its column only ever needs icon-width, never the
 * ~80px a text pill needed — which is what leaves the Score column enough
 * room without taking it from anywhere. See ui/badge.tsx for the full
 * reasoning and the column widths below for the actual split.
 */
export function VerdictPanel({
  variantId,
  onRowTrace,
}: {
  variantId: string;
  onRowTrace: (binIndex: number | null) => void;
}) {
  const [tab, setTab] = useState<"rulings" | "info">("rulings");
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState<VerdictFilter>("all");

  const rows = rulingsForVariant(variantId);
  const info = VARIANT_INFO[variantId];

  const filtered = useMemo(() => {
    const base = filter === "all" ? rows : rows.filter((r) => r.verdict === filter);
    const sorted = [...base].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "score") return (a.score - b.score) * dir;
      return a.time.localeCompare(b.time) * dir;
    });
    return sorted;
  }, [rows, filter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  return (
    <div className="flex h-full w-full min-w-0 flex-col lg:w-[320px] lg:shrink-0 lg:border-l lg:border-zinc-200 2xl:w-[380px]">
      <TabList
        idPrefix="verdict-panel"
        value={tab}
        onChange={setTab}
        items={[
          { value: "rulings", label: "Rulings", count: rows.length },
          { value: "info", label: "Variant info" },
        ]}
      />

      <TabPanel value="rulings" active={tab === "rulings"} idPrefix="verdict-panel">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <SegmentedControl
            aria-label="Filter by verdict"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "upheld", label: "Upheld" },
              { value: "reversed", label: "Reversed" },
              { value: "contested", label: "Contested" },
            ]}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {/*
            min-w lives on the <table> itself (page-brief-core rule: a min-w
            on <td>/<th> has zero layout effect). table-fixed + a <colgroup>
            percentage split locks column widths so none can be squeezed by
            content — the Verdict column only has to fit an icon now, so
            18% buys it 2-3x its actual ~24px minimum at every container
            width in the 1264-1920px sweep, with the freed share going to
            Score and Listing instead of fighting them for it.
          */}
          <table className="w-full min-w-[256px] table-fixed border-collapse">
            <caption className="sr-only">
              Recent match rulings for the focused variant, sortable by time or score, filterable by verdict.
            </caption>
            <colgroup>
              <col className="w-[16%]" />
              <col className="w-[44%]" />
              <col className="w-[22%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead>
              <tr className="text-left text-[10.5px] uppercase tracking-wider text-zinc-500">
                <SortableHeader label="Time" active={sortKey === "time"} dir={sortDir} onClick={() => toggleSort("time")} />
                <th scope="col" className="py-1.5 font-medium">
                  Listing
                </th>
                <SortableHeader label="Score" active={sortKey === "score"} dir={sortDir} onClick={() => toggleSort("score")} align="right" />
                <th scope="col" className="py-1.5 text-center font-medium">
                  Verdict
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <RulingRow key={r.id} ruling={r} onRowTrace={onRowTrace} />
              ))}
            </tbody>
          </table>
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[12.5px] text-zinc-500">No rulings match this filter.</p>
          ) : null}
        </div>
      </TabPanel>

      <TabPanel value="info" active={tab === "info"} idPrefix="verdict-panel">
        {info ? (
          <div className="space-y-4 p-4">
            <div className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <Info className="mt-0.5 size-3.5 shrink-0 text-rose-600" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-zinc-700">{info.notes}</p>
            </div>
            <Card>
              <CardHeader title="Variant details" />
              <dl className="space-y-3 text-[12.5px]">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Owner</dt>
                  <dd className="mt-0.5 text-zinc-800">{info.owner}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Deployed</dt>
                  <dd className="mt-0.5 tabular-nums text-zinc-800">{info.deployed}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Ensemble</dt>
                  <dd className="mt-0.5 leading-relaxed text-zinc-800">{info.ensemble}</dd>
                </div>
              </dl>
            </Card>
          </div>
        ) : null}
      </TabPanel>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  dir,
  onClick,
  align = "left",
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: "left" | "right";
}) {
  return (
    <th scope="col" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className="py-1.5 font-medium">
      <button
        type="button"
        onClick={onClick}
        className={`-my-1 inline-flex min-h-6 items-center gap-1 rounded px-0.5 py-1 focus-visible:outline-2 outline-offset-2 outline-rose-600 ${
          align === "right" ? "flex-row-reverse" : ""
        } ${active ? "text-zinc-800" : "text-zinc-500 hover:text-zinc-700"}`}
      >
        {label}
        {active ? (
          dir === "asc" ? (
            <ArrowUp className="size-3" aria-hidden="true" />
          ) : (
            <ArrowDown className="size-3" aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown className="size-3 opacity-50" aria-hidden="true" />
        )}
      </button>
    </th>
  );
}

function RulingRow({ ruling, onRowTrace }: { ruling: Ruling; onRowTrace: (b: number | null) => void }) {
  const binIndex = scoreToBin(ruling.score);
  return (
    <tr
      tabIndex={0}
      onMouseEnter={() => onRowTrace(binIndex)}
      onMouseLeave={() => onRowTrace(null)}
      onFocus={() => onRowTrace(binIndex)}
      onBlur={() => onRowTrace(null)}
      className="border-t border-zinc-100 align-middle focus-visible:outline-2 outline-offset-[-2px] outline-rose-600 hover:bg-zinc-50"
    >
      <td className="whitespace-nowrap py-2 text-[12px] tabular-nums text-zinc-500">{ruling.time}</td>
      <td className="min-w-0 py-2 pr-2">
        <div className="flex items-center gap-2">
          <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-zinc-100">
            <Image
              src={`https://images.unsplash.com/photo-${ruling.avatarId}?q=80&w=48&auto=format&fit=crop&crop=faces`}
              alt=""
              fill
              sizes="24px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium text-zinc-900">{ruling.listing}</span>
            <span className="block truncate text-[10.5px] text-zinc-500">
              {ruling.category} {"\u00b7"} {ruling.buyer}
            </span>
          </span>
        </div>
      </td>
      <td className="whitespace-nowrap py-2 text-right text-[12.5px] font-medium tabular-nums text-zinc-900">
        {ruling.score.toFixed(2)}
      </td>
      <td className="py-2">
        <div className="flex items-center justify-center">
          <VerdictMark verdict={ruling.verdict} />
        </div>
      </td>
    </tr>
  );
}
