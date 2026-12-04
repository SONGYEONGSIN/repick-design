"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Columns3, Hash, LayoutList, Search, Settings as SettingsIcon, X } from "lucide-react";
import { CHANNEL_META, CONTENT_ITEMS, STAGE_META } from "./data";
import { FOCUS_RING } from "./focus";
import type { NavKey } from "./AppShell";

type Result =
  | { kind: "nav"; key: NavKey; label: string; icon: typeof CalendarDays }
  | { kind: "item"; id: string; label: string; sub: string };

const NAV_RESULTS: Array<{ key: NavKey; label: string; icon: typeof CalendarDays }> = [
  { key: "calendar", label: "Go to Calendar", icon: CalendarDays },
  { key: "board", label: "Go to Board", icon: Columns3 },
  { key: "library", label: "Go to Library", icon: LayoutList },
  { key: "channels", label: "Go to Channels", icon: Hash },
  { key: "settings", label: "Go to Settings", icon: SettingsIcon },
];

export default function CommandPalette({
  onClose,
  onNavChange,
  onPinItem,
}: {
  onClose: () => void;
  onNavChange: (key: NavKey) => void;
  onPinItem: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    const navMatches: Result[] = NAV_RESULTS.filter((n) => !q || n.label.toLowerCase().includes(q)).map((n) => ({
      kind: "nav",
      key: n.key,
      label: n.label,
      icon: n.icon,
    }));
    const itemMatches: Result[] = CONTENT_ITEMS.filter(
      (i) => !q || i.title.toLowerCase().includes(q) || CHANNEL_META[i.channel].label.toLowerCase().includes(q),
    )
      .slice(0, 12)
      .map((i) => ({
        kind: "item",
        id: i.id,
        label: i.title,
        sub: `${CHANNEL_META[i.channel].label} · ${STAGE_META[i.stage].label}`,
      }));
    return [...navMatches, ...itemMatches];
  }, [query]);

  const safeHighlight = Math.min(highlight, Math.max(0, results.length - 1));

  function choose(result: Result) {
    if (result.kind === "nav") onNavChange(result.key);
    else onPinItem(result.id);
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
      if (target) choose(target);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Search Tideline" onKeyDown={handleKeyDown} className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="palette-results"
            aria-activedescendant={results[safeHighlight] ? `palette-opt-${safeHighlight}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            placeholder="Search content, or jump to a view…"
            className={`min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button type="button" aria-label="Close command palette" onClick={onClose} className={`flex size-8 shrink-0 items-center justify-center rounded text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <ul id="palette-results" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm font-normal text-zinc-600">No matches for &quot;{query}&quot;.</li>}
          {results.map((r, i) => {
            const Icon = r.kind === "nav" ? r.icon : CHANNEL_META[CONTENT_ITEMS.find((c) => c.id === r.id)!.channel].icon;
            return (
              <li key={`${r.kind}-${r.kind === "nav" ? r.key : r.id}`}>
                <button
                  id={`palette-opt-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === safeHighlight}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => choose(r)}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-normal ${FOCUS_RING} ${
                    i === safeHighlight ? "bg-emerald-50 text-emerald-700" : "text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-zinc-600" />
                  <span className="min-w-0 flex-1 truncate">{r.label}</span>
                  {r.kind === "item" && <span className="shrink-0 text-xs font-normal text-zinc-600">{r.sub}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
