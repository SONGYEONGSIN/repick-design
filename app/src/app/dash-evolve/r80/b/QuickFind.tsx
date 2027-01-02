"use client";

import { ClipboardList, History, LayoutDashboard, Search, Tags, Users2, X, type LucideIcon } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { CATEGORIES, REVIEW_QUEUE, type CategoryId } from "./data";
import { HAIRLINE, FOCUS, PANEL_BG, INK_FAINT, INK_QUIET, INK_PRIMARY, MOTION, cls } from "./theme";

type Command = {
  key: string;
  label: string;
  hint: string;
  group: "Navigate" | "Categories" | "Review queue";
  Icon: LucideIcon;
  run: () => void;
};

// Mounted by the parent only while the palette is open (see AppFrame), so every
// `useState` below already starts fresh on each open — no effect is needed to
// reset `query`/`highlight` in response to an `open` prop flipping.
export default function QuickFind({
  onClose,
  onNavigate,
  onSelectCategory,
  onSelectItem,
}: {
  onClose: () => void;
  onNavigate: (id: string) => void;
  onSelectCategory: (id: CategoryId) => void;
  onSelectItem: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);

  const commands: Command[] = useMemo(() => {
    const nav: Command[] = [
      { key: "nav-overview", label: "Overview", hint: "Hero summary and grade-delta chart", group: "Navigate", Icon: LayoutDashboard, run: () => onNavigate("overview") },
      { key: "nav-queue", label: "Review queue", hint: "Items awaiting QA", group: "Navigate", Icon: ClipboardList, run: () => onNavigate("queue") },
      { key: "nav-categories", label: "Categories", hint: "Match rate by category", group: "Navigate", Icon: Tags, run: () => onNavigate("categories") },
      { key: "nav-audit", label: "Audit log", hint: "Past grading decisions", group: "Navigate", Icon: History, run: () => onNavigate("audit") },
      { key: "nav-sellers", label: "Sellers", hint: "Sellers behind the queue", group: "Navigate", Icon: Users2, run: () => onNavigate("sellers") },
    ];
    const cats: Command[] = CATEGORIES.map((c) => ({
      key: `cat-${c.id}`,
      label: c.label,
      hint: `${c.matchRate.toFixed(1)}% match rate · ${c.resolved.toLocaleString("en-US")} resolved`,
      group: "Categories",
      Icon: Tags,
      run: () => onSelectCategory(c.id),
    }));
    const items: Command[] = REVIEW_QUEUE.map((q) => ({
      key: `item-${q.id}`,
      label: `${q.id} — ${q.itemName}`,
      hint: `AI grade ${q.aiGrade} · ${q.status}`,
      group: "Review queue",
      Icon: ClipboardList,
      run: () => onSelectItem(q.id),
    }));
    return [...nav, ...cats, ...items];
  }, [onNavigate, onSelectCategory, onSelectItem]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  }, [commands, query]);

  function execute(cmd: Command | undefined) {
    if (!cmd) return;
    cmd.run();
    onClose();
  }

  const groups: Command["group"][] = ["Navigate", "Categories", "Review queue"];

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]">
      <button aria-label="Close command palette" onClick={onClose} className="fixed inset-0 bg-black/70" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className={cls("relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border", HAIRLINE, PANEL_BG, "shadow-2xl shadow-black/50")}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlight((h) => Math.min(h + 1, filtered.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight((h) => Math.max(h - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            execute(filtered[highlight]);
          } else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}
      >
        <div className={cls("flex h-12 items-center gap-2 border-b px-3.5", HAIRLINE)}>
          <Search size={15} aria-hidden="true" className={INK_FAINT} />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="quickfind-listbox"
            aria-activedescendant={filtered[highlight] ? `qf-${filtered[highlight].key}` : undefined}
            placeholder="Jump to an item, category, or page…"
            className={cls(
              "min-w-0 flex-1 rounded-md bg-transparent text-sm font-normal",
              INK_PRIMARY,
              "placeholder:text-zinc-400",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14B8A6]",
            )}
          />
          <button type="button" onClick={onClose} className={cls("grid h-7 w-7 shrink-0 place-items-center rounded-lg", INK_FAINT, "hover:bg-white/[0.06]", MOTION, FOCUS)}>
            <X size={14} aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <ul id="quickfind-listbox" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? <li className={cls("px-3 py-6 text-center text-sm font-normal", INK_FAINT)}>No matches for &ldquo;{query}&rdquo;.</li> : null}
          {groups.map((group) => {
            const rows = filtered.filter((c) => c.group === group);
            if (rows.length === 0) return null;
            return (
              <Fragment key={group}>
                <li role="presentation" className={cls("px-2.5 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>
                  {group}
                </li>
                {rows.map((cmd) => {
                  const idx = filtered.indexOf(cmd);
                  const active = idx === highlight;
                  const Icon = cmd.Icon;
                  return (
                    <li key={cmd.key} id={`qf-${cmd.key}`} role="option" aria-selected={active}>
                      <button
                        type="button"
                        tabIndex={-1}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => execute(cmd)}
                        className={cls(
                          "flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left",
                          MOTION,
                          FOCUS,
                          active ? "bg-[#14B8A6]/15" : "hover:bg-white/[0.06]",
                        )}
                      >
                        <Icon size={15} aria-hidden="true" className={active ? "text-[#14B8A6]" : INK_FAINT} />
                        <span className="min-w-0 flex-1">
                          <span className={cls("block truncate text-sm font-medium", INK_PRIMARY)}>{cmd.label}</span>
                          <span className={cls("block truncate text-xs font-normal", INK_QUIET)}>{cmd.hint}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </Fragment>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
