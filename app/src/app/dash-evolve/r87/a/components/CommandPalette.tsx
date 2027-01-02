"use client";

import { ArrowRight, Filter, KeyRound, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { APPLICATIONS, STATUS_LABEL, type AppStatus } from "../lib/data";
import { Eyebrow, FOCUS_RING } from "./ui";

interface Command {
  id: string;
  label: string;
  meta: string;
  onRun: () => void;
}

const FILTER_SHORTCUTS: AppStatus[] = ["flagged", "needs_info", "pending"];

export function CommandPalette({
  onClose,
  onSelectApplication,
  onSetStatusFilter,
}: {
  onClose: () => void;
  onSelectApplication: (id: string) => void;
  onSetStatusFilter: (status: AppStatus | "all") => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();

  // Reset the active index whenever the query text changes. Adjusted during
  // render via a state-mirror (not a ref -- this repo's lint config also
  // forbids reading/writing ref.current during render) and not inside an
  // effect, per React's own "adjust state during render" guidance.
  const [prevQ, setPrevQ] = useState(q);
  if (prevQ !== q) {
    setPrevQ(q);
    if (activeIndex !== 0) setActiveIndex(0);
  }

  const commands: Command[] = useMemo(() => {
    const appCommands: Command[] = APPLICATIONS.filter(
      (a) => q === "" || a.sellerName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    ).map((a) => ({
      id: `app-${a.id}`,
      label: `${a.sellerName} — ${a.id}`,
      meta: a.category,
      onRun: () => onSelectApplication(a.id),
    }));

    const filterCommands: Command[] = FILTER_SHORTCUTS.filter((s) => q === "" || `show ${STATUS_LABEL[s].toLowerCase()}`.includes(q) || STATUS_LABEL[s].toLowerCase().includes(q)).map((s) => ({
      id: `filter-${s}`,
      label: `Show ${STATUS_LABEL[s].toLowerCase()} applications`,
      meta: "Filter",
      onRun: () => onSetStatusFilter(s),
    }));

    return [...appCommands.slice(0, 6), ...filterCommands];
  }, [q, onSelectApplication, onSetStatusFilter]);

  function runCommand(cmd: Command) {
    cmd.onRun();
    onClose();
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, commands.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = commands[activeIndex];
      if (cmd) runCommand(cmd);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-20 sm:pt-24" role="presentation" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            type="text"
            placeholder="Search applications by seller, ID or category…"
            aria-label="Search applications by seller, ID or category"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-results"
            aria-activedescendant={commands[activeIndex] ? `command-${commands[activeIndex].id}` : undefined}
            className={`h-9 min-w-0 flex-1 rounded-md bg-transparent px-1 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button type="button" onClick={onClose} className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-medium hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            <span className="sr-only">Close command palette</span>
          </button>
        </div>

        <div id="command-palette-results" className="max-h-[60vh] overflow-y-auto p-2">
          {commands.length === 0 ? <p className="px-2.5 py-6 text-center text-sm font-normal text-zinc-500">No applications or filters match that.</p> : null}

          {commands.length > 0 ? (
            <div>
              <div className="px-2.5 py-1">
                <Eyebrow>Applications & filters</Eyebrow>
              </div>
              {commands.map((cmd, i) => {
                const isFilter = cmd.meta === "Filter";
                return (
                  <button
                    key={cmd.id}
                    id={`command-${cmd.id}`}
                    type="button"
                    onClick={() => runCommand(cmd)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-zinc-900 ${FOCUS_RING} ${i === activeIndex ? "bg-violet-50" : "hover:bg-zinc-50"}`}
                  >
                    {isFilter ? <Filter className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" /> : <KeyRound className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate">
                      <span>{cmd.label}</span>
                      {!isFilter && <span className="ml-2 text-[11px] font-normal text-zinc-500">{cmd.meta}</span>}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="border-t border-zinc-200 px-4 py-2 text-[11px] font-normal text-zinc-500">↑↓ to navigate · Enter to select · Esc to close</div>
      </div>
    </div>
  );
}
