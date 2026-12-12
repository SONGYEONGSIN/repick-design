"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Crown } from "lucide-react";
import type { Attribute, Entity } from "../data";
import { FOCUS_RING } from "../lib/focus";
import { Progress } from "./ui/Progress";
import { Badge } from "./ui/Badge";

type SortKey = "attribute" | Entity["id"];
type SortDir = "asc" | "desc";

function SortIcon({ active }: { active: "ascending" | "descending" | "none" }) {
  if (active === "ascending") return <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />;
  if (active === "descending") return <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />;
  return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
}

// Independently-scoped sort axis: `sortKey`/`sortDir` are local state owned
// only by this table. They decide row ORDER here and are never read by the
// chart card, the leaderboard or the page header — those widgets read the
// entity-selection / category-filter props instead (see page.tsx).
export function ComparisonTable({ axes, entities }: { axes: Attribute[]; entities: Entity[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("attribute");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const rows = useMemo(() => {
    const copy = [...axes];
    copy.sort((a, b) => {
      let cmp: number;
      if (sortKey === "attribute") {
        cmp = a.label.localeCompare(b.label);
      } else {
        cmp = a.scores[sortKey] - b.scores[sortKey];
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [axes, sortKey, sortDir]);

  const colCount = 1 + entities.length;
  const attributePct = colCount === 4 ? 37 : 50;
  const entityPct = colCount === 4 ? 20 : 24;

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <table className="w-full table-fixed border-collapse text-sm">
      <caption className="mb-3 text-left text-sm font-normal text-zinc-400">
        Comparing {rows.length} attributes across {entities.map((e) => e.name).join(", ")}, sorted by{" "}
        {sortKey === "attribute" ? "attribute name" : entities.find((e) => e.id === sortKey)?.name}.
      </caption>
      <colgroup>
        <col style={{ width: `${attributePct}%` }} />
        {entities.map((entity) => (
          <col key={entity.id} style={{ width: `${entityPct}%` }} />
        ))}
      </colgroup>
      <thead>
        <tr className="border-b border-white/10">
          <th scope="col" aria-sort={ariaSortFor("attribute")} className="px-3 py-2.5 text-left font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => toggleSort("attribute")}
              className={`${FOCUS_RING} flex items-center gap-1 rounded-sm font-medium text-zinc-400 hover:text-zinc-100`}
            >
              Attribute
              <SortIcon active={ariaSortFor("attribute")} />
            </button>
          </th>
          {entities.map((entity) => (
            <th
              key={entity.id}
              scope="col"
              aria-sort={ariaSortFor(entity.id)}
              className="px-3 py-2.5 text-right font-medium text-zinc-400"
            >
              <button
                type="button"
                onClick={() => toggleSort(entity.id)}
                className={`${FOCUS_RING} flex w-full min-w-0 items-center justify-end gap-1 rounded-sm font-medium text-zinc-400 hover:text-zinc-100`}
              >
                <span className="min-w-0 truncate">{entity.shortName}</span>
                <SortIcon active={ariaSortFor(entity.id)} />
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((axis) => {
          const values = entities.map((e) => axis.scores[e.id]);
          const best = Math.max(...values);
          return (
            <tr key={axis.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
              <td className="px-3 py-2.5">
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-zinc-100">{axis.label}</span>
                  <Badge tone="neutral" className="w-fit">
                    {categoryLabelFor(axis.category)}
                  </Badge>
                </div>
              </td>
              {entities.map((entity) => {
                const value = axis.scores[entity.id];
                const isBest = value === best;
                return (
                  <td key={entity.id} className="px-3 py-2.5 text-right align-middle">
                    <div className="flex flex-col items-end gap-1">
                      <span className="flex items-center gap-1 whitespace-nowrap font-medium tabular-nums text-zinc-100">
                        {isBest ? (
                          <Crown className="h-3 w-3 text-violet-300" aria-hidden="true" />
                        ) : null}
                        {value}
                        {isBest ? <span className="sr-only"> (best in row)</span> : null}
                      </span>
                      <Progress
                        value={value}
                        label={`${entity.name} ${axis.label} score`}
                        className="w-8"
                        barClassName={entity.fillClass}
                      />
                    </div>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function categoryLabelFor(category: Attribute["category"]): string {
  if (category === "platform") return "Platform";
  if (category === "trust") return "Trust";
  return "Experience";
}
