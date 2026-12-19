"use client";

import { ListFilter } from "lucide-react";
import { CHANNELS, type ChannelId } from "../lib/data";

const ACCENT = "#F97316";

export function FilterBar({
  value,
  onChange,
}: {
  value: ChannelId | "all";
  onChange: (next: ChannelId | "all") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter flights by channel">
      <ListFilter className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      <button
        type="button"
        aria-pressed={value === "all"}
        onClick={() => onChange("all")}
        className={`rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
          value === "all"
            ? "border-white/15 bg-zinc-50 text-zinc-900"
            : "border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
        }`}
        style={{ outlineColor: ACCENT }}
      >
        All channels
      </button>
      {CHANNELS.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c.id)}
            className={`rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
              active ? "text-zinc-900" : "border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            }`}
            style={active ? { backgroundColor: ACCENT, borderColor: ACCENT, outlineColor: ACCENT } : { outlineColor: ACCENT }}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
