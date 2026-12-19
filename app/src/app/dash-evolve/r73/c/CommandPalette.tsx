"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Globe, LayoutGrid, ShieldAlert, Server, CornerDownLeft } from "lucide-react";
import { REGIONS, STATUS_STYLE } from "./data";
import type { NavId } from "./Sidebar";

type Item =
  | { kind: "nav"; id: NavId; label: string; hint: string; icon: typeof Globe }
  | { kind: "region"; id: string; label: string; hint: string; status: (typeof REGIONS)[number]["metrics"]["24h"]["status"] };

const NAV_RESULTS: { id: NavId; label: string; hint: string; icon: typeof Globe }[] = [
  { id: "overview", label: "Go to Overview", hint: "Jump to top", icon: LayoutGrid },
  { id: "regions", label: "Go to Regions", hint: "Ranked list panel", icon: Globe },
  { id: "incidents", label: "Go to Incidents", hint: "Filter by incident", icon: ShieldAlert },
  { id: "pops", label: "Go to Edge PoPs", hint: "Appendix table", icon: Server },
];

export default function CommandPalette({
  open,
  onClose,
  onSelectRegion,
  onSelectNav,
}: {
  open: boolean;
  onClose: () => void;
  onSelectRegion: (id: string) => void;
  onSelectNav: (id: NavId) => void;
}) {
  // Mounting/unmounting PaletteBody (rather than keeping one instance alive and resetting its
  // state from an effect watching `open`) is what gives it fresh `query`/`index` on every open —
  // each open creates a brand new component instance, so its own useState initializers already
  // do the "reset." No effect reads/writes that state in response to `open` changing.
  if (!open) return null;
  return <PaletteBody onClose={onClose} onSelectRegion={onSelectRegion} onSelectNav={onSelectNav} />;
}

function PaletteBody({
  onClose,
  onSelectRegion,
  onSelectNav,
}: {
  onClose: () => void;
  onSelectRegion: (id: string) => void;
  onSelectNav: (id: NavId) => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Runs once, on this fresh mount — not gated on a prop, so it never sets state in response to
  // a dependency change (just an imperative focus() call, nothing for set-state-in-effect to flag).
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items: Item[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const navItems: Item[] = NAV_RESULTS.filter((n) => n.label.toLowerCase().includes(q)).map((n) => ({
      kind: "nav" as const,
      id: n.id,
      label: n.label,
      hint: n.hint,
      icon: n.icon,
    }));
    const regionItems: Item[] = REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q),
    ).map((r) => ({
      kind: "region" as const,
      id: r.id,
      label: `${r.name} — ${r.code}`,
      hint: `${r.city}, ${r.country}`,
      status: r.metrics["24h"].status,
    }));
    return [...navItems, ...regionItems];
  }, [query]);

  function commit(item: Item) {
    if (item.kind === "nav") onSelectNav(item.id);
    else onSelectRegion(item.id);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close command palette"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3 focus-within:ring-2 focus-within:ring-inset focus-within:ring-lime-600">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                onClose();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => Math.min(i + 1, Math.max(items.length - 1, 0)));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter" && items[index]) {
                e.preventDefault();
                commit(items[index]);
              } else if (e.key === "Tab") {
                // Minimal focus trap: this input is the only tab stop while the palette is
                // open (results are reached by Arrow keys / mouse, not Tab), so Tab never
                // lands on the page behind the overlay.
                e.preventDefault();
              }
            }}
            aria-label="Search regions, PoPs, and pages"
            placeholder="Search regions, PoPs, or pages…"
            className="h-7 flex-1 border-none bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-500"
          />
          <kbd className="rounded border border-zinc-300 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500">Esc</kbd>
        </div>
        <ul role="listbox" aria-label="Command palette results" className="max-h-80 overflow-y-auto py-1.5">
          {items.length === 0 ? <li className="px-4 py-6 text-center text-sm text-zinc-500">No matches.</li> : null}
          {items.map((item, i) => (
            <li key={`${item.kind}-${item.id}`}>
              <button
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={i === index}
                onMouseEnter={() => setIndex(i)}
                onClick={() => commit(item)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left ${
                  i === index ? "bg-lime-50" : "hover:bg-zinc-50"
                }`}
              >
                {item.kind === "nav" ? (
                  <item.icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                ) : (
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_STYLE[item.status].dot}`} aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-zinc-900">{item.label}</span>
                  <span className="block truncate text-xs text-zinc-500">{item.hint}</span>
                </span>
                {i === index ? <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
