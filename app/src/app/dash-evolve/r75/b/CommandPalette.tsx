"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import type { Ticket } from "./data";
import { FOCUS_RING, StatusBadge } from "./ui";

// Fully self-contained: query and open state live only here. Jumping to a result sets selection
// (and, on narrow screens, the mobile view) through `onJumpTo` — nothing about sort, filter or
// pinned state is ever touched from this component.
export function CommandPalette({
  tickets,
  open,
  onOpenChange,
  onJumpTo,
}: {
  tickets: Ticket[];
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
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tickets.slice(0, 6);
    return tickets
      .filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.company.toLowerCase().includes(q) ||
          t.contact.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [tickets, query]);

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onOpenChange(false)}
      onCancel={() => onOpenChange(false)}
      className="m-0 w-[min(560px,calc(100vw-2rem))] rounded-xl border border-white/10 bg-zinc-900 p-0 shadow-xl shadow-black/50 backdrop:bg-black/50"
      style={{ position: "fixed", top: "12vh", left: "50%", transform: "translateX(-50%)" }}
      aria-label="Command palette"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to a ticket, customer, or company…"
          className={`min-w-0 flex-1 bg-transparent text-[14px] font-normal text-zinc-50 placeholder:text-zinc-400 ${FOCUS_RING}`}
          aria-label="Search tickets"
        />
        <kbd className="shrink-0 rounded border border-white/10 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
          Esc
        </kbd>
      </div>
      <ul className="max-h-80 overflow-y-auto p-2" aria-label="Results">
        {results.length === 0 ? (
          <li className="px-3 py-6 text-center text-[13px] font-normal text-zinc-400">
            No tickets match &ldquo;{query}&rdquo;.
          </li>
        ) : (
          results.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  onJumpTo(t.id);
                  onOpenChange(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/5 ${FOCUS_RING}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-50">{t.id}</span>
                    <StatusBadge status={t.status} />
                  </span>
                  <span className="mt-0.5 block w-full truncate text-[12px] font-normal text-zinc-400">
                    {t.subject} · {t.company}
                  </span>
                </span>
                <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              </button>
            </li>
          ))
        )}
      </ul>
    </dialog>
  );
}
