"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CAMPAIGNS, CHANNELS, CHANNEL_ORDER, STAGES, STAGE_ORDER, TIERS, TIER_ORDER } from "./data";
import { BORDER, cx, FOCUS, FOCUS_INSET, PANEL_BG, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT, TRANSITION } from "./tokens";
import { ICONS } from "./ui";

type PaletteItem = { nodeId: string; label: string; group: string; iconKey: string };

function buildItems(): PaletteItem[] {
  const items: PaletteItem[] = [];
  for (const id of CHANNEL_ORDER) items.push({ nodeId: `channel:${id}`, label: CHANNELS[id].name, group: "Channel", iconKey: CHANNELS[id].iconKey });
  for (const c of CAMPAIGNS) items.push({ nodeId: `campaign:${c.id}`, label: c.name, group: "Campaign", iconKey: "layers" });
  for (const id of STAGE_ORDER) items.push({ nodeId: `stage:${id}`, label: STAGES[id].name, group: "Stage", iconKey: STAGES[id].iconKey });
  for (const id of TIER_ORDER) items.push({ nodeId: `tier:${id}`, label: TIERS[id].name, group: "Revenue tier", iconKey: TIERS[id].iconKey });
  return items;
}

const ALL_ITEMS = buildItems();

export default function CommandPalette({ onClose, onSelectNode }: { onClose: () => void; onSelectNode: (nodeId: string) => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ITEMS;
    return ALL_ITEMS.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleQueryChange(next: string) {
    // Reset the active row in the same handler that changes the query, instead of a separate
    // effect keyed on [query] — that effect called setState synchronously whenever its own
    // dependency changed, which is exactly the pattern that triggers cascading renders.
    setQuery(next);
    setActiveIndex(0);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        const item = results[activeIndex];
        if (item) {
          onSelectNode(item.nodeId);
          onClose();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [results, activeIndex, onClose, onSelectNode]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button type="button" aria-label="Close command palette" onClick={onClose} className="absolute inset-0 bg-zinc-900/40" />
      <div role="dialog" aria-modal="true" aria-label="Search channels and campaigns" className={cx("relative w-full max-w-lg overflow-hidden rounded-2xl border", BORDER, PANEL_BG, "shadow-2xl shadow-zinc-900/20")}>
        <div className={cx("flex h-14 items-center gap-2.5 border-b px-4", BORDER)}>
          <Search size={17} aria-hidden="true" className={TEXT_SECONDARY} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Jump to a channel, campaign, stage or tier…"
            aria-label="Search channels, campaigns, stages and revenue tiers"
            className={cx("h-full min-w-0 flex-1 rounded-md bg-transparent text-sm font-normal", TEXT_PRIMARY, "placeholder:text-zinc-500", FOCUS_INSET)}
          />
          <button type="button" onClick={onClose} aria-label="Close" className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", TRANSITION, FOCUS, "hover:bg-zinc-100")}>
            <X size={15} aria-hidden="true" className={TEXT_SECONDARY} />
          </button>
        </div>
        <ul aria-label="Results" className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? <li className={cx("px-3 py-6 text-center text-sm font-normal", TEXT_SECONDARY)}>No matches for &ldquo;{query}&rdquo;.</li> : null}
          {results.map((item, i) => {
            const Icon = ICONS[item.iconKey] ?? ICONS.layers;
            const active = i === activeIndex;
            return (
              <li key={item.nodeId}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => {
                    onSelectNode(item.nodeId);
                    onClose();
                  }}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left",
                    TRANSITION,
                    FOCUS,
                    active ? "bg-teal-50" : "hover:bg-zinc-100",
                  )}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-zinc-100 text-zinc-600">
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx("block truncate text-sm font-medium", TEXT_PRIMARY)}>{item.label}</span>
                  </span>
                  <span className={cx("shrink-0 text-[11px] font-medium", TEXT_SECONDARY_TINT)}>{item.group}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
