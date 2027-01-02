"use client";

import { useState } from "react";
import { Search, X, Workflow as WorkflowIcon, Activity, CornerDownLeft } from "lucide-react";
import { WORKFLOWS } from "../data";
import { WORKFLOW_ICONS } from "./icons";

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  icon: typeof Activity;
  onSelect: () => void;
}

/**
 * ⌘K command palette. Deterministic, keyboard-driven: Up/Down moves a highlighted index,
 * Enter activates it. Selecting a workflow routes through the SAME `onSelectWorkflow` callback
 * the Workflow table uses, so the palette is a second entry point into one real piece of state
 * rather than a decorative list.
 */
export function CommandPalette({
  open,
  onClose,
  onSelectWorkflow,
}: {
  open: boolean;
  onClose: () => void;
  onSelectWorkflow: (id: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);

  if (!open) return null;

  const items: PaletteItem[] = [
    {
      id: "nav-feed",
      label: "Jump to live feed",
      hint: "View",
      icon: Activity,
      onSelect: () => {
        onSelectWorkflow(null);
        onClose();
      },
    },
    ...WORKFLOWS.map((w) => ({
      id: w.id,
      label: `Filter feed: ${w.name}`,
      hint: "Workflow",
      icon: WORKFLOW_ICONS[w.icon] ?? WorkflowIcon,
      onSelect: () => {
        onSelectWorkflow(w.id);
        onClose();
      },
    })),
  ];

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );
  const activeIndex = Math.min(highlighted, Math.max(filtered.length - 1, 0));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24">
      <div className="absolute inset-0 bg-zinc-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
      >
        <div className="flex h-[52px] items-center gap-2 border-b border-zinc-100 px-3">
          <Search className="h-4 w-4 flex-shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlighted(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHighlighted((i) => Math.min(i + 1, filtered.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setHighlighted((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter" && filtered[activeIndex]) {
                e.preventDefault();
                filtered[activeIndex].onSelect();
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Search runs, workflows, actions…"
            className="flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-[32px] w-[32px] flex-shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ul role="listbox" className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-zinc-500">No matches.</li>
          ) : (
            filtered.map((item, i) => {
              const Icon = item.icon;
              const isActive = i === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setHighlighted(i)}
                    onClick={item.onSelect}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive ? "bg-blue-50 text-blue-700" : "text-zinc-700"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <span className="flex-shrink-0 text-[11px] uppercase tracking-wide text-zinc-500">
                      {item.hint}
                    </span>
                    {isActive ? (
                      <CornerDownLeft className="h-3.5 w-3.5 flex-shrink-0 text-blue-500" aria-hidden="true" />
                    ) : null}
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
