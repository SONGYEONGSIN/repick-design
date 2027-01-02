"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { ActionItem, Priority } from "./data";
import { FOCUS_RING, SeverityBadge } from "./ui";

const PRIORITY_LABEL: Record<Priority, string> = { now: "Now", soon: "Soon", later: "Later" };
const PRIORITY_TONE: Record<Priority, "critical" | "medium" | "low"> = { now: "critical", soon: "medium", later: "low" };
const PRIORITY_RANK: Record<Priority, number> = { now: 0, soon: 1, later: 2 };

export function RecommendedActions({ accountId, actions }: { accountId: string; actions: ActionItem[] }) {
  const [planned, setPlanned] = useState<Set<string>>(() => new Set());
  const ordered = [...actions].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  function toggle(id: string) {
    setPlanned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <ol role="list" aria-label="Recommended actions" className="min-w-0 space-y-2.5">
      {ordered.map((action, i) => {
        const isPlanned = planned.has(`${accountId}:${action.id}`);
        const key = `${accountId}:${action.id}`;
        return (
          <li
            key={action.id}
            className={`flex min-w-0 items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors ${
              isPlanned ? "border-zinc-200 bg-zinc-50" : "border-zinc-200 bg-white"
            }`}
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white text-[11px] font-bold tabular-nums text-zinc-500">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge tone={PRIORITY_TONE[action.priority]}>{PRIORITY_LABEL[action.priority]}</SeverityBadge>
                <span className={`text-sm font-bold ${isPlanned ? "text-zinc-500 line-through decoration-zinc-300" : "text-zinc-900"}`}>
                  {action.title}
                </span>
              </div>
              <p className="mt-1 max-w-[65ch] text-sm text-zinc-600">{action.rationale}</p>
              <p className="mt-1 text-xs font-medium text-zinc-500">Suggested owner: {action.owner}</p>
            </div>
            <button
              type="button"
              aria-pressed={isPlanned}
              onClick={() => toggle(key)}
              className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${FOCUS_RING} ${
                isPlanned ? "border-violet-700 bg-violet-700 text-white" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
              }`}
            >
              <Check className="h-3 w-3" aria-hidden="true" />
              {isPlanned ? "Planned" : "Mark planned"}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
