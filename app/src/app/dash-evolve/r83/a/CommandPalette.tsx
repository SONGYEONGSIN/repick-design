"use client";

import { Hexagon, LayoutList, Percent, Search, Truck } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QUICK_ACTIONS, STATUS_META, TERRITORIES, VEHICLES } from "./data";

export function CommandPalette({
  open,
  onClose,
  onSelectVehicle,
  onRunAction,
}: {
  open: boolean;
  onClose: () => void;
  onSelectVehicle: (id: string) => void;
  onRunAction: (actionId: (typeof QUICK_ACTIONS)[number]["id"]) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const closeAndReset = useCallback(() => {
    onClose();
    setQuery("");
  }, [onClose]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) closeAndReset();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeAndReset]);

  const q = query.trim().toLowerCase();

  const vehicleResults = useMemo(
    () => (q ? VEHICLES.filter((v) => v.id.toLowerCase().includes(q) || v.driver.toLowerCase().includes(q)) : VEHICLES).slice(0, 6),
    [q],
  );
  const territoryResults = useMemo(
    () => (q ? TERRITORIES.filter((t) => t.name.toLowerCase().includes(q)) : TERRITORIES).slice(0, 4),
    [q],
  );
  const actionResults = useMemo(
    () => (q ? QUICK_ACTIONS.filter((a) => a.label.toLowerCase().includes(q)) : QUICK_ACTIONS),
    [q],
  );

  if (!open) return null;

  const nothingFound = vehicleResults.length === 0 && territoryResults.length === 0 && actionResults.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-[14vh]">
      <button type="button" aria-label="Close command palette" onClick={closeAndReset} className="absolute inset-0" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/20 motion-safe:animate-[rise_140ms_ease-out] motion-reduce:animate-none"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4">
          <Search className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={"Jump to a vehicle, territory, or action\u2026"}
            aria-label="Command palette search"
            className="h-12 w-full rounded-sm bg-transparent text-[14px] text-zinc-900 placeholder:text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {vehicleResults.length > 0 ? (
            <div className="mb-1">
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-600">Vehicles</p>
              {vehicleResults.map((v) => {
                const meta = STATUS_META[v.status];
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onSelectVehicle(v.id);
                      closeAndReset();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-800 hover:bg-zinc-50 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <Truck className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate font-mono">{v.id}</span>
                    <span className="shrink-0 truncate text-[11px] text-zinc-600">{v.driver}</span>
                    <span className={`shrink-0 truncate text-[11px] font-medium ${meta.text}`}>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {territoryResults.length > 0 ? (
            <div className="mb-1">
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-600">Territories</p>
              {territoryResults.map((t) => (
                <div key={t.id} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-800">
                  <Hexagon className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{t.name}</span>
                </div>
              ))}
            </div>
          ) : null}

          {actionResults.length > 0 ? (
            <div>
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-600">Actions</p>
              {actionResults.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onRunAction(a.id);
                    closeAndReset();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-800 hover:bg-zinc-50 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
                >
                  {a.id.startsWith("layer") ? (
                    <Percent className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  ) : (
                    <LayoutList className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  )}
                  {a.label}
                </button>
              ))}
            </div>
          ) : null}

          {nothingFound ? <p className="px-2.5 py-6 text-center text-[13px] text-zinc-600">No matches for &ldquo;{query}&rdquo;.</p> : null}
        </div>
      </div>
    </div>
  );
}
