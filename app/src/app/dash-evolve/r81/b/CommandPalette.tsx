"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { campaignStatus, CAMPAIGNS, CHANNEL_META, compactNumber, formatDayRange, STATUS_META } from "./data";
import { BORDER, cx, FOCUS, PANEL_BG, TEXT_MUTED, TEXT_STRONG } from "./tokens";
import { CHANNEL_ICONS, STATUS_ICONS } from "./ui";

export default function CommandPalette({ onClose, onSelectCampaign }: { onClose: () => void; onSelectCampaign: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = CAMPAIGNS.filter((c) => !q || c.name.toLowerCase().includes(q) || CHANNEL_META[c.channel].label.toLowerCase().includes(q) || STATUS_META[campaignStatus(c)].label.toLowerCase().includes(q));
    return matches.slice(0, 8);
  }, [query]);

  // Resets the highlighted row whenever the query itself changes, without an Effect: adjusting
  // state during render (the pattern react.dev recommends for "derived state that resets when a
  // value changes") instead of writing it back from a useEffect keyed on query.
  const [prevQuery, setPrevQuery] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    setActiveIndex(0);
  }

  function commit(id: string) {
    onSelectCampaign(id);
    onClose();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) commit(target.id);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/30 px-4 pt-24" role="dialog" aria-modal="true" aria-label="Search campaigns">
      <button type="button" aria-label="Close search" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div className={cx("relative w-full max-w-lg overflow-hidden rounded-2xl border", BORDER, PANEL_BG, "shadow-2xl shadow-zinc-900/20")}>
        <div className={cx("flex items-center gap-2.5 border-b px-4", BORDER)}>
          <Search size={17} aria-hidden="true" className={TEXT_MUTED} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search campaigns by name, channel, or status"
            aria-label="Search campaigns"
            className={cx("h-14 min-w-0 flex-1 bg-transparent text-sm font-normal outline-none", TEXT_STRONG, "placeholder:text-zinc-500")}
          />
          <button type="button" onClick={onClose} aria-label="Close search" className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", "hover:bg-zinc-100", FOCUS)}>
            <X size={15} aria-hidden="true" className={TEXT_MUTED} />
          </button>
        </div>
        <ul aria-label="Campaign results" className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? <li className={cx("px-3 py-6 text-center text-sm font-normal", TEXT_MUTED)}>No campaigns match &ldquo;{query}&rdquo;.</li> : null}
          {results.map((c, i) => {
            const status = campaignStatus(c);
            const ChannelIcon = CHANNEL_ICONS[CHANNEL_META[c.channel].iconKey];
            const StatusIcon = STATUS_ICONS[STATUS_META[status].iconKey];
            const active = i === activeIndex;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => commit(c.id)}
                  onMouseEnter={() => setActiveIndex(i)}
                  onFocus={() => setActiveIndex(i)}
                  className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", FOCUS, active ? "bg-emerald-50" : "hover:bg-zinc-50")}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600">
                    <ChannelIcon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx("block truncate text-[13px] font-medium", TEXT_STRONG)}>{c.name}</span>
                    <span className={cx("mt-0.5 flex items-center gap-1.5 text-[11px] font-normal", TEXT_MUTED)}>
                      <StatusIcon size={11} aria-hidden="true" />
                      {STATUS_META[status].label} &middot; {formatDayRange(c.startDay, c.endDay)}
                    </span>
                  </span>
                  <span className={cx("shrink-0 tabular-nums text-[11px] font-normal", TEXT_MUTED)}>{compactNumber(c.audience)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
