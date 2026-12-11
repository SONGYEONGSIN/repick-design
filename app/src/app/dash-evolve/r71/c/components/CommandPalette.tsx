"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, ClipboardList, Search, Settings, SlidersHorizontal } from "lucide-react";
import { ACTIVE_REVIEWS, type Section } from "../lib/data";

interface NavItem {
  kind: "nav";
  id: Section;
  label: string;
  hint: string;
  icon: typeof ClipboardList;
}

interface ReviewItem {
  kind: "review";
  id: number;
  label: string;
  hint: string;
}

type Item = NavItem | ReviewItem;

const NAV_ITEMS: NavItem[] = [
  { kind: "nav", id: "queue", label: "Review queue", hint: "Go to section", icon: ClipboardList },
  { kind: "nav", id: "vendors", label: "Vendor directory", hint: "Go to section", icon: Building2 },
  { kind: "nav", id: "reports", label: "Reports", hint: "Go to section", icon: SlidersHorizontal },
  { kind: "nav", id: "settings", label: "Settings", hint: "Go to section", icon: Settings },
];

export default function CommandPalette({
  open,
  onClose,
  onSelectReview,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onSelectReview: (id: number) => void;
  onNavigate: (section: Section) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const navMatches = NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(q));
    const reviewMatches: ReviewItem[] = ACTIVE_REVIEWS.filter((r) => r.vendor.toLowerCase().includes(q)).map((r) => ({
      kind: "review",
      id: r.id,
      label: r.vendor,
      hint: `${r.tier} · ${r.status} · ${r.daysOpen}d open`,
    }));
    return [...navMatches, ...reviewMatches].slice(0, 8);
  }, [query]);

  // "Adjust state when a prop changes" pattern (React's own escape hatch for this): a plain
  // conditional set-state during render, not inside an effect, so opening the palette resets its
  // search without tripping react-hooks/set-state-in-effect.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
      setHighlighted(0);
    }
  }

  // `highlighted` only needs to persist across arrow-key presses; once the result list changes
  // shape (new query) it's clamped back into range here, at render time, rather than written back
  // via a `[query]`-keyed effect.
  const safeHighlighted = items.length === 0 ? 0 : Math.min(highlighted, items.length - 1);

  // Focusing the input is a DOM side effect (not a state update), so it stays in an effect.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlighted((h) => Math.min(Math.max(h, 0) + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((h) => Math.max(h - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = items[safeHighlighted];
        if (item) select(item);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, items, safeHighlighted]);

  function select(item: Item) {
    if (item.kind === "nav") onNavigate(item.id);
    else onSelectReview(item.id);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]" role="presentation">
      <button
        type="button"
        aria-label="Close command palette"
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-3.5">
          <Search className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vendors, or jump to a section…"
            aria-label="Search vendors or sections"
            className="w-full min-w-0 rounded-md bg-transparent text-[13.5px] text-zinc-100 placeholder:text-zinc-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
          />
          <kbd className="shrink-0 rounded-md border border-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-400">Esc</kbd>
        </div>

        <ul role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-1.5">
          {items.length === 0 && (
            <li className="px-3 py-6 text-center text-[12.5px] text-zinc-400">No matches for &ldquo;{query}&rdquo;</li>
          )}
          {items.map((item, i) => (
            <li key={`${item.kind}-${item.id}`}>
              <button
                type="button"
                role="option"
                aria-selected={i === safeHighlighted}
                onMouseEnter={() => setHighlighted(i)}
                onClick={() => select(item)}
                className={[
                  "flex w-full min-w-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors motion-reduce:transition-none",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                  i === safeHighlighted ? "bg-rose-500/15" : "hover:bg-zinc-800/60",
                ].join(" ")}
              >
                {item.kind === "nav" ? (
                  <item.icon className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
                ) : (
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-[9px] font-medium text-rose-300" aria-hidden="true">
                    V
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block w-full truncate whitespace-nowrap text-[12.5px] font-medium text-zinc-200">{item.label}</span>
                  <span className="block w-full truncate whitespace-nowrap text-[11px] text-zinc-400">{item.hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
