"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Workflow as WorkflowIcon, X, XCircle } from "lucide-react";
import { WORKFLOWS, WORKFLOW_STATUS_LABEL } from "./data";
import { FOCUS_RING } from "./focus";

/**
 * The ⌘K command palette's one job on this page: set the workflow-filter axis that the workflow
 * table and the run feed both read. It does not pin a run and it does not touch the severity
 * panel's period toggle — picking a workflow here is exactly equivalent to clicking that
 * workflow's row in the table below.
 */
export default function CommandPalette({
  currentFilterId,
  onClose,
  onSelectWorkflow,
}: {
  currentFilterId: string | null;
  onClose: () => void;
  onSelectWorkflow: (id: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORKFLOWS;
    return WORKFLOWS.filter((w) => w.name.toLowerCase().includes(q) || w.category.toLowerCase().includes(q) || w.trigger.toLowerCase().includes(q));
  }, [query]);

  const showClearOption = query.trim() === "" && currentFilterId !== null;
  const totalRows = results.length + (showClearOption ? 1 : 0);
  const safeHighlight = Math.min(highlight, Math.max(0, totalRows - 1));

  function choose(id: string | null) {
    onSelectWorkflow(id);
    onClose();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((i) => Math.min(totalRows - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showClearOption && safeHighlight === 0) {
        choose(null);
      } else {
        const idx = showClearOption ? safeHighlight - 1 : safeHighlight;
        const target = results[idx];
        if (target) choose(target.id);
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/50 px-4 pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Filter the run feed by workflow" onKeyDown={handleKeyDown} className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="palette-results"
            aria-activedescendant={
              showClearOption && safeHighlight === 0
                ? "palette-opt-clear"
                : results[showClearOption ? safeHighlight - 1 : safeHighlight]
                  ? `palette-opt-${results[showClearOption ? safeHighlight - 1 : safeHighlight].id}`
                  : undefined
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            placeholder="Filter the feed by workflow name, category, trigger…"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button type="button" aria-label="Close command palette" onClick={onClose} className={`flex size-8 shrink-0 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <ul id="palette-results" role="listbox" aria-label="Workflows" className="max-h-80 overflow-y-auto p-2">
          {showClearOption && (
            <li>
              <button
                id="palette-opt-clear"
                type="button"
                role="option"
                aria-selected={safeHighlight === 0}
                onMouseEnter={() => setHighlight(0)}
                onClick={() => choose(null)}
                className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-normal ${FOCUS_RING} ${
                  safeHighlight === 0 ? "bg-blue-50 text-blue-700" : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <XCircle aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
                Clear workflow filter — show every run
              </button>
            </li>
          )}
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm font-normal text-zinc-500">No workflows match &quot;{query}&quot;.</li>}
          {results.map((w, i) => {
            const idx = showClearOption ? i + 1 : i;
            return (
              <li key={w.id}>
                <button
                  id={`palette-opt-${w.id}`}
                  type="button"
                  role="option"
                  aria-selected={idx === safeHighlight}
                  onMouseEnter={() => setHighlight(idx)}
                  onClick={() => choose(w.id)}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-normal ${FOCUS_RING} ${
                    idx === safeHighlight ? "bg-blue-50 text-blue-700" : "text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <WorkflowIcon aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
                  <span className="min-w-0 flex-1 truncate">
                    {w.name} <span className="text-zinc-500">&middot; {w.category}</span>
                  </span>
                  <span className="shrink-0 text-xs font-normal text-zinc-500">{WORKFLOW_STATUS_LABEL[w.status]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
