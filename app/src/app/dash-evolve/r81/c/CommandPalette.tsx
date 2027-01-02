"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { ACCOUNTS, healthScore, riskTierOf, type Account } from "./data";
import { FOCUS_RING } from "./ui";

export function CommandPalette({
  open,
  onClose,
  onSelectAccount,
}: {
  open: boolean;
  onClose: () => void;
  onSelectAccount: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset the filter text during render when `open` just changed, instead of inside an effect —
  // the "adjusting state without an Effect" pattern, so this isn't a setState-in-effect reset.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setQuery("");
  }

  useEffect(() => {
    if (!open) return;
    // Focus moves to the filter input the moment the dialog mounts, as a real paint-verified
    // focus transition — not a ring left on an element that is no longer visible. This is a real
    // external-system (DOM focus) side effect, so it stays in the effect.
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const matches: Account[] = ACCOUNTS.filter((a) => a.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button type="button" aria-label="Close command palette" onClick={onClose} className="absolute inset-0 bg-zinc-900/30" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jump to account"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search accounts by name…"
            aria-label="Search accounts by name"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 ${FOCUS_RING}`}
          />
        </div>
        <ul role="listbox" aria-label="Matching accounts" className="max-h-72 overflow-y-auto py-1">
          {matches.length === 0 && <li className="px-4 py-3 text-sm text-zinc-500">No accounts match “{query}”.</li>}
          {matches.map((a) => {
            const score = healthScore(a);
            const tier = riskTierOf(score);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    onSelectAccount(a.id);
                    onClose();
                  }}
                  className={`flex w-full min-w-0 items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800">{a.name}</span>
                  <span
                    className={`shrink-0 text-xs font-bold tabular-nums ${
                      tier === "critical" ? "text-rose-700" : tier === "watch" ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {score}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
