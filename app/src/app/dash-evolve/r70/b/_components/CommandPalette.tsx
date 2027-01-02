"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Layers, Server, CreditCard, TrendingUp, Database, Smartphone, Search as SearchIcon, LayoutGrid } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TEAMS, formatCompactUSD, teamTotal, GRAND_TOTAL, type ViewDimension } from "../data";

const TEAM_ICON: Record<string, LucideIcon> = {
  platform: Server,
  payments: CreditCard,
  growth: TrendingUp,
  data: Database,
  mobile: Smartphone,
  search: SearchIcon,
};

interface PaletteAction {
  id: string;
  group: "View" | "Cost center";
  label: string;
  hint: string;
  icon: LucideIcon;
  run: () => void;
}

export function CommandPalette({
  onClose,
  onSelectTeam,
  onSelectView,
}: {
  onClose: () => void;
  onSelectTeam: (teamId: string | null) => void;
  onSelectView: (view: ViewDimension) => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const viewActions: PaletteAction[] = (
      [
        ["service", "Group by service"],
        ["team", "Group by team"],
        ["region", "Group by region"],
      ] as Array<[ViewDimension, string]>
    ).map(([dim, label]) => ({
      id: `view-${dim}`,
      group: "View",
      label,
      hint: "View",
      icon: LayoutGrid,
      run: () => onSelectView(dim),
    }));

    const teamActions: PaletteAction[] = [
      {
        id: "team-all",
        group: "Cost center",
        label: "All cost centers",
        hint: formatCompactUSD(GRAND_TOTAL),
        icon: Layers,
        run: () => onSelectTeam(null),
      },
      ...TEAMS.map((team) => ({
        id: `team-${team.id}`,
        group: "Cost center" as const,
        label: team.name,
        hint: formatCompactUSD(teamTotal(team.id)),
        icon: TEAM_ICON[team.id],
        run: () => onSelectTeam(team.id),
      })),
    ];

    return [...viewActions, ...teamActions];
  }, [onSelectTeam, onSelectView]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [actions, query]);

  // The parent only mounts this component while the palette is open (see Workspace.tsx), so a
  // fresh mount already starts with empty `query`/`index` state — no reset-on-open effect needed.
  // This effect just moves focus into the input once that fresh mount has painted.
  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, []);

  // `index` only ever needs to track the current list; clamping it at read time (rather than
  // resetting it from an effect keyed on `query`) keeps the highlight valid with no extra render.
  const safeIndex = Math.min(index, Math.max(filtered.length - 1, 0));

  function commit(action: PaletteAction | undefined) {
    if (!action) return;
    action.run();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-[12vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(i + 1, filtered.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            commit(filtered[safeIndex]);
          }
        }}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4">
          <SearchIcon className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            placeholder="Jump to a view or cost center…"
            aria-label="Command palette search"
            className="h-12 w-full rounded-md border-0 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700"
          />
          <kbd className="flex-shrink-0 rounded border border-zinc-300 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">Esc</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-zinc-500">No matches.</li>
          ) : (
            filtered.map((action, i) => {
              const Icon = action.icon;
              // Arrow keys move this highlight and Enter activates it; every row is also a real,
              // independently focusable button, so plain Tab + Enter and a mouse click both work
              // without relying on any roving-tabindex listbox pattern.
              const isActive = i === safeIndex;
              const showGroupLabel = i === 0 || filtered[i - 1].group !== action.group;
              return (
                <li key={action.id}>
                  {showGroupLabel ? (
                    <p className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 ${i === 0 ? "pt-1" : "pt-3"}`}>
                      {action.group}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => commit(action)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700 ${
                      isActive ? "bg-emerald-50 text-emerald-900" : "text-zinc-700"
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0 text-zinc-500" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{action.label}</span>
                    <span className="flex-shrink-0 text-xs tabular-nums text-zinc-500">{action.hint}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
