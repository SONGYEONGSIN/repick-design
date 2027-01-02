"use client";

import { useMemo, useState } from "react";
import { ScanFace } from "lucide-react";
import { BACKLOGGED_QUEUE_THRESHOLD, HUB_LABEL, TECHS, type Tech } from "./data";
import { formatDecimal1, formatInt } from "./format";
import { FOCUS, SortHeaderButton, StatusPill, TechAvatar, Tile, TileHead, type SortDir } from "./ui";

type SortCol = "queue" | "avg";

export function AuthQueueCard({
  hoveredTechId,
  onHoverTech,
}: {
  hoveredTechId: string | null;
  onHoverTech: (id: string | null) => void;
}) {
  const [sortCol, setSortCol] = useState<SortCol>("queue");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo<Tech[]>(() => {
    const copy = [...TECHS];
    copy.sort((a, b) => {
      const av = sortCol === "queue" ? a.queue : a.avgMinPerItem;
      const bv = sortCol === "queue" ? b.queue : b.avgMinPerItem;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return copy;
  }, [sortCol, sortDir]);

  function toggleSort(col: SortCol) {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
  }

  function ariaSortFor(col: SortCol): "ascending" | "descending" | "none" {
    if (sortCol !== col) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <Tile spanClass="lg:col-span-5 lg:row-span-2" labelledBy="auth-queue-title" id="auth-queue">
      <TileHead icon={<ScanFace className="h-3.5 w-3.5" aria-hidden="true" />} title="Authentication queue" titleId="auth-queue-title" />
      <div className="flex-1 overflow-y-auto">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">
            Authentication techs by current queue size. Hovering or focusing a row updates the Tech load tile independently of the hub
            filter above.
          </caption>
          <colgroup>
            <col style={{ width: "40%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "22%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              <th scope="col" className="px-4 py-2.5 text-left text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Tech
              </th>
              <th scope="col" className="px-2 py-2.5 text-left text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Status
              </th>
              <th scope="col" aria-sort={ariaSortFor("queue")} className="px-2 py-2.5 text-right">
                <SortHeaderButton active={sortCol === "queue"} dir={sortDir} onClick={() => toggleSort("queue")} align="right">
                  Queue
                </SortHeaderButton>
              </th>
              <th scope="col" aria-sort={ariaSortFor("avg")} className="px-2 py-2.5 text-right">
                <SortHeaderButton active={sortCol === "avg"} dir={sortDir} onClick={() => toggleSort("avg")} align="right">
                  Min/ea
                </SortHeaderButton>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((tech) => {
              const backlogged = tech.queue > BACKLOGGED_QUEUE_THRESHOLD;
              const isHovered = hoveredTechId === tech.id;
              return (
                <tr
                  key={tech.id}
                  tabIndex={0}
                  onMouseEnter={() => onHoverTech(tech.id)}
                  onMouseLeave={() => onHoverTech(null)}
                  onFocus={() => onHoverTech(tech.id)}
                  onBlur={() => onHoverTech(null)}
                  className={`border-b border-white/5 last:border-b-0 transition-colors ${FOCUS} ${
                    isHovered ? "bg-sky-500/10" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <th scope="row" className="px-4 py-2.5 text-left font-normal">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <TechAvatar avatarId={tech.avatarId} name={tech.name} size={28} />
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-zinc-100">{tech.name}</span>
                        <span className="block truncate text-[11px] text-zinc-400">{HUB_LABEL[tech.hub]}</span>
                      </span>
                    </div>
                  </th>
                  <td className="px-2 py-2.5">
                    <StatusPill tone={backlogged ? "warn" : "ok"}>{backlogged ? "Backlogged" : "On queue"}</StatusPill>
                  </td>
                  <td className="px-2 py-2.5 text-right text-[13px] font-medium tabular-nums whitespace-nowrap text-zinc-100">
                    {formatInt(tech.queue)}
                  </td>
                  <td className="px-2 py-2.5 text-right text-[13px] tabular-nums whitespace-nowrap text-zinc-400">
                    {formatDecimal1(tech.avgMinPerItem)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Tile>
  );
}
