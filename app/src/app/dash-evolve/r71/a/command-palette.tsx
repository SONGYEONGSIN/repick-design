"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search, X } from "lucide-react";
import { CATEGORY_LABEL, type CaseItem, type Severity } from "./data";
import { FOCUS_RING } from "./ui";
import type { PeriodWindow } from "./selectors";

interface CommandPaletteProps {
  open: boolean;
  cases: CaseItem[];
  onClose: () => void;
  onSelectCase: (id: string) => void;
  onSetSeverity: (s: Severity | "all") => void;
  onSetPeriod: (p: PeriodWindow) => void;
}

type Entry =
  | { kind: "case"; id: string; label: string; sub: string }
  | { kind: "action"; id: string; label: string; sub: string; run: () => void };

// Wrapper owns no state of its own: while closed it renders nothing, so the dialog below is fully
// unmounted and re-mounts with fresh initial state (query "", activeIndex 0) the next time it
// opens — no effect is needed to reset anything on an `open` transition.
export function CommandPalette({ open, ...rest }: CommandPaletteProps) {
  if (!open) return null;
  return <PaletteDialog {...rest} />;
}

function PaletteDialog({
  cases,
  onClose,
  onSelectCase,
  onSetSeverity,
  onSetPeriod,
}: Omit<CommandPaletteProps, "open">) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mount-only: moves focus into the freshly-mounted dialog. No setState here, so this can't
  // trigger `react-hooks/set-state-in-effect`.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const entries = useMemo<Entry[]>(() => {
    const actions: Entry[] = [
      {
        kind: "action",
        id: "act-critical",
        label: "Filter feed: critical severity",
        sub: "Show only critical-severity cases",
        run: () => onSetSeverity("critical"),
      },
      {
        kind: "action",
        id: "act-all",
        label: "Filter feed: clear severity filter",
        sub: "Show every severity",
        run: () => onSetSeverity("all"),
      },
      {
        kind: "action",
        id: "act-7d",
        label: "Set rail period: last 7 days",
        sub: "Queue summary window",
        run: () => onSetPeriod("7d"),
      },
      {
        kind: "action",
        id: "act-24h",
        label: "Set rail period: last 24 hours",
        sub: "Queue summary window",
        run: () => onSetPeriod("24h"),
      },
    ];
    const caseEntries: Entry[] = cases.map((c) => ({
      kind: "case" as const,
      id: c.id,
      label: `${c.id} — ${c.title}`,
      sub: `${CATEGORY_LABEL[c.category]} · ${c.customerName}`,
    }));
    const all = [...actions, ...caseEntries];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 8);
    return all.filter((e) => `${e.label} ${e.sub}`.toLowerCase().includes(q)).slice(0, 10);
  }, [query, cases, onSetSeverity, onSetPeriod]);

  function commit(entry: Entry) {
    if (entry.kind === "case") onSelectCase(entry.id);
    else entry.run();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24" role="presentation">
      <div className="fixed inset-0 bg-zinc-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, entries.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            const entry = entries[activeIndex];
            if (entry) commit(entry);
          }
        }}
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-100 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a case, customer, or filter action…"
            aria-label="Command palette search"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button
            type="button"
            aria-label="Close command palette"
            onClick={onClose}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ul role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto py-1">
          {entries.length === 0 && <li className="px-4 py-6 text-center text-sm text-zinc-500">No matches</li>}
          {entries.map((entry, i) => (
            <li key={entry.id}>
              <button
                type="button"
                role="option"
                aria-selected={i === activeIndex}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => commit(entry)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm ${FOCUS_RING} ${
                  i === activeIndex ? "bg-teal-50" : "hover:bg-zinc-50"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-zinc-900">{entry.label}</span>
                  <span className="block truncate text-xs text-zinc-500">{entry.sub}</span>
                </span>
                {i === activeIndex && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
