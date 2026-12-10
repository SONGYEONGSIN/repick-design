"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import type { Load } from "./data";
import { FOCUS_RING, StatusBadge } from "./ui";

// The palette owns its own open flag and query string. Neither value is read by any other
// component in this folder — opening it never touches table sort/filter/selection state, and
// closing it never resets them either.
export function CommandPalette({
  loads,
  open,
  onOpenChange,
  onJumpTo,
}: {
  loads: Load[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJumpTo: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      // Focus lands in the search field the moment the native dialog paints its focus trap.
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return loads.slice(0, 6);
    return loads
      .filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.shipper.toLowerCase().includes(q) ||
          l.carrier.toLowerCase().includes(q) ||
          l.destination.toLowerCase().includes(q) ||
          l.origin.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [loads, query]);

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onOpenChange(false)}
      onCancel={() => onOpenChange(false)}
      className="m-0 w-[min(560px,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 shadow-xl backdrop:bg-zinc-900/30"
      style={{ position: "fixed", top: "12vh", left: "50%", transform: "translateX(-50%)" }}
      aria-label="Command palette"
    >
      <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to a load, shipper, or carrier…"
          className={`min-w-0 flex-1 bg-transparent text-[14px] font-normal text-zinc-900 placeholder:text-zinc-400 ${FOCUS_RING}`}
          aria-label="Search loads"
        />
        <kbd className="shrink-0 rounded border border-zinc-300 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
          Esc
        </kbd>
      </div>
      <ul className="max-h-80 overflow-y-auto p-2" aria-label="Results">
        {results.length === 0 ? (
          <li className="px-3 py-6 text-center text-[13px] font-normal text-zinc-500">
            No loads match &ldquo;{query}&rdquo;.
          </li>
        ) : (
          results.map((l) => (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => {
                  onJumpTo(l.id);
                  onOpenChange(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-900">{l.id}</span>
                    <StatusBadge status={l.status} />
                  </span>
                  <span className="mt-0.5 block w-full truncate text-[12px] font-normal text-zinc-500">
                    {l.shipper} · {l.origin} → {l.destination}
                  </span>
                </span>
                <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
              </button>
            </li>
          ))
        )}
      </ul>
    </dialog>
  );
}
