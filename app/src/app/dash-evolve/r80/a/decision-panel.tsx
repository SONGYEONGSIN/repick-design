"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Info } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { MODEL_INFO, decisionsForModel, scoreToBucket, type Decision, type Outcome } from "./data";
import { OutcomeBadge } from "./ui/badge";
import { Card, CardHeader } from "./ui/card";
import { SegmentedControl } from "./ui/segmented";
import { TabList, TabPanel } from "./ui/tabs";

type SortKey = "time" | "score";
type SortDir = "asc" | "desc";
type OutcomeFilter = "all" | Outcome;

/**
 * Right pane. Two jobs: (1) a real sortable/filterable table of the pinned
 * model's recent decisions, and (2) a "Model info" detail tab. Hovering or
 * focusing a table row calls `onRowFocus(bucketIndex | null)` — an EPHEMERAL,
 * narrow signal (just "which score bucket does this row belong to") that the
 * parent forwards to the chart as `highlightedBucket`. It is a different
 * variable from the rail's `pinnedId` (model-rail.tsx): it never changes which
 * model is loaded, never changes this table's own rows, and clears itself on
 * mouseleave/blur — a second, independently-scoped reaction living entirely
 * alongside the first, not threaded through it.
 */
export function DecisionPanel({
  modelId,
  onRowFocus,
}: {
  modelId: string;
  onRowFocus: (bucketIndex: number | null) => void;
}) {
  const [tab, setTab] = useState<"decisions" | "info">("decisions");
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState<OutcomeFilter>("all");

  const rows = decisionsForModel(modelId);
  const info = MODEL_INFO[modelId];

  const filtered = useMemo(() => {
    const base = filter === "all" ? rows : rows.filter((d) => d.outcome === filter);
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
    <div className="flex h-full w-full min-w-0 flex-col lg:w-[320px] lg:shrink-0 lg:border-l lg:border-white/10 2xl:w-[380px]">
      <TabList
        idPrefix="decision-panel"
        value={tab}
        onChange={setTab}
        items={[
          { value: "decisions", label: "Decisions", count: rows.length },
          { value: "info", label: "Model info" },
        ]}
      />

      <TabPanel value="decisions" active={tab === "decisions"} idPrefix="decision-panel">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <SegmentedControl
            aria-label="Filter by outcome"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "accepted", label: "Accepted" },
              { value: "declined", label: "Declined" },
              { value: "disputed", label: "Disputed" },
            ]}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <table className="w-full table-fixed border-collapse">
            <caption className="sr-only">
              Recent match decisions for the selected model, sortable by time or score, filterable by outcome.
            </caption>
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[38%]" />
              <col className="w-[16%]" />
              <col className="w-[32%]" />
            </colgroup>
            <thead>
              <tr className="text-left text-[10.5px] uppercase tracking-wider text-zinc-400">
                <SortableHeader label="Time" active={sortKey === "time"} dir={sortDir} onClick={() => toggleSort("time")} />
                <th scope="col" className="py-1.5 font-medium">
                  Listing
                </th>
                <SortableHeader label="Score" active={sortKey === "score"} dir={sortDir} onClick={() => toggleSort("score")} align="right" />
                <th scope="col" className="py-1.5 font-medium">
                  Outcome
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <DecisionRow key={d.id} decision={d} onRowFocus={onRowFocus} />
              ))}
            </tbody>
          </table>
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[12.5px] text-zinc-400">No decisions match this filter.</p>
          ) : null}
        </div>
      </TabPanel>

      <TabPanel value="info" active={tab === "info"} idPrefix="decision-panel">
        {info ? (
          <div className="space-y-4 p-4">
            <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3">
              <Info className="mt-0.5 size-3.5 shrink-0 text-rose-400" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-zinc-300">{info.notes}</p>
            </div>
            <Card>
              <CardHeader title="Model details" />
              <dl className="space-y-3 text-[12.5px]">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Owner</dt>
                  <dd className="mt-0.5 text-zinc-200">{info.owner}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Deployed</dt>
                  <dd className="mt-0.5 tabular-nums text-zinc-200">{info.deployed}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Ensemble</dt>
                  <dd className="mt-0.5 leading-relaxed text-zinc-200">{info.ensemble}</dd>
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
        className={`-my-1 inline-flex min-h-6 items-center gap-1 rounded px-0.5 py-1 focus-visible:outline-2 outline-offset-2 outline-rose-400 ${
          align === "right" ? "flex-row-reverse" : ""
        } ${active ? "text-zinc-200" : "text-zinc-400 hover:text-zinc-300"}`}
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

function DecisionRow({ decision, onRowFocus }: { decision: Decision; onRowFocus: (b: number | null) => void }) {
  const bucket = scoreToBucket(decision.score);
  return (
    <tr
      tabIndex={0}
      onMouseEnter={() => onRowFocus(bucket)}
      onMouseLeave={() => onRowFocus(null)}
      onFocus={() => onRowFocus(bucket)}
      onBlur={() => onRowFocus(null)}
      className="border-t border-white/5 align-middle focus-visible:outline-2 outline-offset-[-2px] outline-rose-400 hover:bg-white/[0.03]"
    >
      <td className="whitespace-nowrap py-2 text-[12px] tabular-nums text-zinc-400">{decision.time}</td>
      <td className="min-w-0 py-2 pr-2">
        <div className="flex items-center gap-2">
          <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-white/10">
            <Image
              src={`https://images.unsplash.com/photo-${decision.avatarId}?q=80&w=48&auto=format&fit=crop&crop=faces`}
              alt=""
              fill
              sizes="24px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium text-zinc-200">{decision.listing}</span>
            <span className="block truncate text-[10.5px] text-zinc-400">
              {decision.category} {"\u00b7"} {decision.buyer}
            </span>
          </span>
        </div>
      </td>
      <td className="whitespace-nowrap py-2 text-right text-[12.5px] font-medium tabular-nums text-zinc-100">
        {decision.score.toFixed(2)}
      </td>
      <td className="py-2">
        <OutcomeBadge outcome={decision.outcome} />
      </td>
    </tr>
  );
}
