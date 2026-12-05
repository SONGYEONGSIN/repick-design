"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Hash, Search, X } from "lucide-react";
import { REPORTS, reportEmployee, reportTotal, severityFromScore, usd } from "./data";
import { FOCUS_RING } from "./focus";
import { SeverityBadge } from "./ui";

export default function CommandPalette({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (reportId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scored = REPORTS.map((r) => {
      const employee = reportEmployee(r);
      const haystack = `${r.id} ${employee.name} ${employee.department} ${employee.role}`.toLowerCase();
      return { r, employee, match: q === "" || haystack.includes(q) };
    }).filter((x) => x.match);
    return scored.slice(0, 20);
  }, [query]);

  const safeHighlight = Math.min(highlight, Math.max(0, results.length - 1));

  function choose(reportId: string) {
    onSelect(reportId);
    onClose();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[safeHighlight];
      if (target) choose(target.r.id);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/70 px-4 pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Jump to a report" onKeyDown={handleKeyDown} className="w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="palette-results"
            aria-activedescendant={results[safeHighlight] ? `palette-opt-${results[safeHighlight].r.id}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            placeholder="Search by employee, report ID, or department…"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-100 placeholder:text-zinc-400 ${FOCUS_RING}`}
          />
          <button type="button" aria-label="Close command palette" onClick={onClose} className={`flex size-8 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-white/10 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <ul id="palette-results" role="listbox" aria-label="Flagged reports" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm font-normal text-zinc-400">No reports match &quot;{query}&quot;.</li>}
          {results.map(({ r, employee }, i) => (
            <li key={r.id}>
              <button
                id={`palette-opt-${r.id}`}
                type="button"
                role="option"
                aria-selected={i === safeHighlight}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => choose(r.id)}
                className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-normal ${FOCUS_RING} ${
                  i === safeHighlight ? "bg-cyan-400/15 text-cyan-100" : "text-zinc-200 hover:bg-white/10"
                }`}
              >
                <Hash aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
                <span className="min-w-0 flex-1 truncate">
                  {employee.name} <span className="text-zinc-400">&middot; {employee.department} &middot; {r.id}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{usd(reportTotal(r))}</span>
                <SeverityBadge severity={severityFromScore(r.riskScore)} short />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
