"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  FEATURES,
  SEVERITY_LABEL,
  SEVERITY_RANK,
  driftScoreOf,
  formatDrift,
  formatValue,
  severityOf,
  type Severity,
} from "./data";
import { Card, CardHeader, FOCUS_RING, FilterChip, SeverityBadge } from "./ui";

type SeverityFilter = "all" | Severity;
type SortKey = "name" | "drift";
type SortDir = "asc" | "desc";

const SEVERITY_FILTERS: { value: SeverityFilter; label: string }[] = [
  { value: "all", label: "All features" },
  { value: "drift", label: SEVERITY_LABEL.drift },
  { value: "watch", label: SEVERITY_LABEL.watch },
  { value: "stable", label: SEVERITY_LABEL.stable },
];

/**
 * Secondary table: sortable by feature name and drift score, filterable by severity. Deliberately
 * NOT wired to the grid's pinned-feature selection — the brief's own fan-out split keeps the
 * table independent so it never becomes a second consumer of the same `pinnedId` prop.
 */
export function FeatureTable() {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("drift");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const withStats = FEATURES.map((feature) => ({
      feature,
      severity: severityOf(feature),
      score: driftScoreOf(feature),
    }));
    const filtered = severityFilter === "all" ? withStats : withStats.filter((r) => r.severity === severityFilter);
    const mul = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === "name") return a.feature.name.localeCompare(b.feature.name) * mul;
      if (a.score !== b.score) return (a.score - b.score) * mul;
      return (SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]) * mul;
    });
  }, [severityFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "drift" ? "desc" : "asc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  function sortIcon(key: SortKey) {
    if (key !== sortKey) return <ArrowUpDown className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
    );
  }

  return (
    <Card className="min-w-0">
      <CardHeader
        title="All monitored features"
        subtitle={`${rows.length} of ${FEATURES.length} feature${FEATURES.length === 1 ? "" : "s"} shown · sortable, filterable by severity`}
      />

      <div className="flex min-w-0 flex-wrap items-center gap-2 border-b border-zinc-800 p-4 sm:p-5">
        {SEVERITY_FILTERS.map((opt) => (
          <FilterChip key={opt.value} selected={severityFilter === opt.value} onClick={() => setSeverityFilter(opt.value)}>
            {opt.label}
          </FilterChip>
        ))}
      </div>

      <div className="min-w-0 px-3 pb-3 sm:px-5 sm:pb-5">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only" style={{ position: "relative" }}>
            All monitored features with their current median, drift score and severity, sortable by
            feature name and drift score, filterable by severity.
          </caption>
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "28%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-800">
              <th scope="col" className="py-2.5 pr-2" aria-sort={ariaSortFor("name")}>
                <button
                  type="button"
                  onClick={() => toggleSort("name")}
                  className={`flex min-h-7 items-center gap-1.5 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-100 ${FOCUS_RING}`}
                >
                  Feature
                  {sortIcon("name")}
                </button>
              </th>
              <th scope="col" className="px-2 py-2.5 text-xs font-medium text-zinc-400">
                Current median
              </th>
              <th scope="col" className="px-2 py-2.5" aria-sort={ariaSortFor("drift")}>
                <button
                  type="button"
                  onClick={() => toggleSort("drift")}
                  className={`flex min-h-7 items-center gap-1.5 py-1 text-xs font-medium text-zinc-400 hover:text-zinc-100 ${FOCUS_RING}`}
                >
                  Drift score
                  {sortIcon("drift")}
                </button>
              </th>
              <th scope="col" className="py-2.5 pl-2 text-xs font-medium text-zinc-400">
                Severity
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-sm text-zinc-400">
                  No features match this filter.
                </td>
              </tr>
            ) : (
              rows.map(({ feature, severity, score }) => (
                <tr key={feature.id}>
                  <td className="break-words py-2.5 pr-2 text-sm text-zinc-100">{feature.name}</td>
                  <td className="px-2 py-2.5 text-right text-xs tabular-nums text-zinc-300">
                    {formatValue(feature.unit, feature.current.median)}
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs tabular-nums text-zinc-300">{formatDrift(score)}</td>
                  <td className="py-2.5 pl-2">
                    <SeverityBadge severity={severity} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
