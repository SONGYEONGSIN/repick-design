"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { FEATURES, driftScoreOf, formatDrift, severityOf } from "./data";
import { FOCUS_RING, SeverityBadge } from "./ui";

export function CommandPalette({
  open,
  onClose,
  onSelectFeature,
}: {
  open: boolean;
  onClose: () => void;
  onSelectFeature: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset the filter text during render when `open` just flipped true, instead of inside an
  // effect (the "adjusting state without an Effect" pattern) — no setState-in-effect reset.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setQuery("");
  }

  useEffect(() => {
    if (!open) return;
    // Moving real DOM focus into the dialog is an external-system side effect, so it stays here.
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const matches = FEATURES.filter((f) => f.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button type="button" aria-label="Close command palette" onClick={onClose} className="absolute inset-0 bg-zinc-950/70" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search features"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-lg"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      >
        <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search monitored features&hellip;"
            aria-label="Search monitored features"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm text-zinc-100 placeholder:text-zinc-400 ${FOCUS_RING}`}
          />
        </div>
        <div role="listbox" aria-label="Matching features" className="max-h-80 overflow-y-auto p-1">
          {matches.length === 0 && (
            <div className="px-3 py-3 text-sm text-zinc-400">No features match &ldquo;{query}&rdquo;.</div>
          )}
          {matches.map((f) => {
            const severity = severityOf(f);
            const score = driftScoreOf(f);
            return (
              <button
                key={f.id}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  onSelectFeature(f.id);
                  onClose();
                }}
                className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-zinc-800 ${FOCUS_RING}`}
              >
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-100">{f.name}</span>
                <span className="shrink-0 text-xs tabular-nums text-zinc-400">{formatDrift(score)}</span>
                <SeverityBadge severity={severity} className="shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
