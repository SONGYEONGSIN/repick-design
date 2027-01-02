"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, BarChart3, Table2, Search, Funnel } from "lucide-react";
import { FOCUS, TEXT_AUX, cx } from "../lib/ui";
import { STAGE_LABEL, STAGE_ORDER, PERIOD_OPTIONS, type StageKey, type PeriodWeeks } from "../lib/data";

interface Command {
  id: string;
  label: string;
  hint: string;
  icon: typeof Search;
  run: () => void;
}

interface CommandPaletteProps {
  onClose: () => void;
  onSetPeriod: (weeks: PeriodWeeks) => void;
  onFocusStage: (stage: StageKey) => void;
  onJumpTo: (target: "funnel" | "table") => void;
}

export function CommandPalette({ onClose, onSetPeriod, onFocusStage, onJumpTo }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  // Mirror the previous query at render time (not a ref) purely to detect "query changed" and
  // reset the active row — reading/writing `ref.current` during render is a hooks violation.
  const [lastQuery, setLastQuery] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  if (query !== lastQuery) {
    setLastQuery(query);
    setActiveIndex(0);
  }

  const commands = useMemo<Command[]>(() => {
    const periodCommands: Command[] = PERIOD_OPTIONS.map((weeks) => ({
      id: `period-${weeks}`,
      label: `View last ${weeks} weeks`,
      hint: "Period",
      icon: Calendar,
      run: () => onSetPeriod(weeks),
    }));
    const stageCommands: Command[] = STAGE_ORDER.map((s) => ({
      id: `stage-${s}`,
      label: `Focus funnel stage: ${STAGE_LABEL[s]}`,
      hint: "Funnel",
      icon: Funnel,
      run: () => onFocusStage(s),
    }));
    return [
      ...periodCommands,
      ...stageCommands,
      { id: "jump-funnel", label: "Jump to conversion funnel", hint: "Panel", icon: BarChart3, run: () => onJumpTo("funnel") },
      { id: "jump-table", label: "Jump to weekly cohort table", hint: "Panel", icon: Table2, run: () => onJumpTo("table") },
    ];
  }, [onSetPeriod, onFocusStage, onJumpTo]);

  const filtered = useMemo(() => commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase())), [commands, query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const cmd = filtered[activeIndex];
        if (cmd) {
          cmd.run();
          onClose();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [filtered, activeIndex, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-24 sm:pt-32">
      <button type="button" aria-label="Close command palette" className="absolute inset-0 bg-zinc-950/70" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative z-10 w-full max-w-lg overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-white/10 px-4">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={"Type a command…"}
            aria-label="Search commands"
            className={cx("h-12 w-full bg-transparent text-sm font-normal text-zinc-100 placeholder:text-zinc-400", FOCUS)}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={filtered[activeIndex]?.id}
          />
        </div>
        <ul id="command-list" role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 && <li className={cx("px-3 py-6 text-center text-sm font-normal", TEXT_AUX)}>No matching commands.</li>}
          {filtered.map((cmd, i) => {
            const Icon = cmd.icon;
            return (
              <li key={cmd.id} role="option" aria-selected={i === activeIndex} id={cmd.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => {
                    cmd.run();
                    onClose();
                  }}
                  className={cx("flex h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-normal", FOCUS, i === activeIndex ? "bg-amber-400/10 text-amber-300" : "text-zinc-300")}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate">{cmd.label}</span>
                  <span className={cx("shrink-0 text-xs font-normal", TEXT_AUX)}>{cmd.hint}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
