"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Layers } from "lucide-react";
import { STAGE_META, type Stage } from "./data";
import { useOutsideClose } from "./hooks";

interface Command {
  id: string;
  label: string;
  hint: string;
  icon: typeof CalendarDays;
  run: () => void;
}

/**
 * The parent only mounts this component while `paletteOpen` is true (see CapacityConsole), so
 * every open is a fresh mount: `query`/`highlight` start clean for free, with no reset-on-open
 * effect needed. The one effect here never calls a state setter — it only reads/writes refs and
 * calls `.focus()` — so there is nothing for `react-hooks/set-state-in-effect` to flag, and focus
 * restoration on close is just that effect's cleanup function running on unmount.
 */
export function CommandPalette({
  onClose,
  onJump,
  onFilter,
}: {
  onClose: () => void;
  onJump: (date: number) => void;
  onFilter: (stage: Stage | "all") => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useOutsideClose(panelRef, true, onClose);

  const commands = useMemo<Command[]>(
    () => [
      {
        id: "jump-12",
        label: "Go to October 12",
        hint: "Fall Drop surge week opens",
        icon: CalendarDays,
        run: () => onJump(12),
      },
      {
        id: "jump-15",
        label: "Go to October 15",
        hint: "Photography falls to 2 of 4 during the surge",
        icon: CalendarDays,
        run: () => onJump(15),
      },
      {
        id: "jump-26",
        label: "Go to October 26",
        hint: "Company all-hands offsite, minimal crew",
        icon: CalendarDays,
        run: () => onJump(26),
      },
      {
        id: "jump-30",
        label: "Go to October 30",
        hint: "Heaviest-staffed day of the month",
        icon: CalendarDays,
        run: () => onJump(30),
      },
      { id: "filter-all", label: "Filter: All stages", hint: "Show total coverage", icon: Layers, run: () => onFilter("all") },
      ...(Object.keys(STAGE_META) as Stage[]).map((stage) => ({
        id: `filter-${stage}`,
        label: `Filter: ${STAGE_META[stage].label}`,
        hint: "Recolor the calendar by this stage",
        icon: Layers,
        run: () => onFilter(stage),
      })),
    ],
    [onJump, onFilter],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  }, [commands, query]);

  // Mount-only: focus the input, and restore focus to whatever triggered the palette once it
  // unmounts. Reads `document.activeElement` and calls `.focus()` — no React state involved.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      trigger?.focus();
    };
  }, []);

  function updateQuery(next: string) {
    setQuery(next);
    setHighlight(0);
  }

  function runAt(index: number) {
    const cmd = filtered[index];
    if (!cmd) return;
    cmd.run();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh]">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="palette-label"
        className="w-full max-w-md rounded-xl border border-white/10 bg-zinc-900 shadow-2xl motion-safe:animate-[rise_0.16s_ease-out]"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlight((h) => Math.min(h + 1, filtered.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight((h) => Math.max(h - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            runAt(highlight);
          }
        }}
      >
        <span id="palette-label" className="sr-only">
          Command palette
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => updateQuery(e.target.value)}
          placeholder="Jump to a day or filter by stage…"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-listbox"
          aria-activedescendant={filtered[highlight] ? `cmd-${filtered[highlight].id}` : undefined}
          className="h-12 w-full rounded-t-xl border-b border-white/10 bg-transparent px-4 text-sm text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
        />
        <div id="palette-listbox" role="listbox" aria-label="Commands" className="max-h-72 overflow-y-auto rounded-b-xl p-1.5">
          {filtered.map((c, i) => (
            <button
              key={c.id}
              id={`cmd-${c.id}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={i === highlight}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => runAt(i)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left ${
                i === highlight ? "bg-rose-600/90 text-white" : "text-zinc-200 hover:bg-white/5"
              }`}
            >
              <c.icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{c.label}</span>
                <span className={`block truncate text-xs ${i === highlight ? "text-rose-100" : "text-zinc-400"}`}>{c.hint}</span>
              </span>
            </button>
          ))}
          {filtered.length === 0 ? <p className="px-3 py-6 text-center text-sm text-zinc-400">No matching commands.</p> : null}
        </div>
      </div>
    </div>
  );
}
