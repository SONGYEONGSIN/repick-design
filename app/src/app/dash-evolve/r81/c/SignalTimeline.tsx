"use client";

import { useState } from "react";
import { CalendarClock, ChevronDown, MessageSquareWarning, Sparkles, TrendingDown, UserMinus } from "lucide-react";
import type { Signal, SignalKind } from "./data";
import { formatDate } from "./format";
import { FOCUS_RING, SeverityBadge, type SeverityTone } from "./ui";

const KIND_ICON: Record<SignalKind, typeof TrendingDown> = {
  usage_drop: TrendingDown,
  ticket_spike: MessageSquareWarning,
  renewal_approaching: CalendarClock,
  champion_departure: UserMinus,
  positive: Sparkles,
};

const KIND_LABEL: Record<SignalKind, string> = {
  usage_drop: "Usage",
  ticket_spike: "Support",
  renewal_approaching: "Renewal",
  champion_departure: "Relationship",
  positive: "Positive",
};

function toneFor(severity: Signal["severity"]): SeverityTone {
  if (severity === "info") return "good";
  return severity;
}

export function SignalTimeline({ signals }: { signals: Signal[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const ordered = [...signals].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <ol role="list" aria-label="Recent signals, most recent first" className="relative min-w-0">
      <div className="absolute bottom-2 left-[15px] top-2 w-px bg-zinc-200" aria-hidden="true" />
      {ordered.map((signal) => {
        const Icon = KIND_ICON[signal.kind];
        const tone = toneFor(signal.severity);
        const open = openId === signal.id;
        return (
          <li key={signal.id} className="relative min-w-0 pb-6 pl-10 last:pb-0">
            <span
              className={`absolute left-0 top-0 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-2 bg-white ${
                tone === "critical"
                  ? "border-rose-300 text-rose-700"
                  : tone === "high"
                    ? "border-orange-300 text-orange-700"
                    : tone === "medium"
                      ? "border-amber-300 text-amber-700"
                      : tone === "good"
                        ? "border-emerald-300 text-emerald-700"
                        : "border-zinc-300 text-zinc-600"
              }`}
              aria-hidden="true"
            >
              <Icon className="h-3.5 w-3.5" />
            </span>

            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-xs font-medium tabular-nums text-zinc-500">{formatDate(signal.date)}</span>
              <SeverityBadge tone={tone}>{KIND_LABEL[signal.kind]}</SeverityBadge>
            </div>
            <h3 className="mt-1 min-w-0 text-[15px] font-bold leading-snug text-zinc-900">{signal.title}</h3>

            <button
              type="button"
              aria-expanded={open}
              aria-controls={`${signal.id}-detail`}
              onClick={() => setOpenId(open ? null : signal.id)}
              className={`mt-1 inline-flex items-center gap-1 rounded text-xs font-medium text-violet-700 hover:text-violet-800 ${FOCUS_RING}`}
            >
              <ChevronDown className={`h-3 w-3 transition-transform duration-150 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              {open ? "Hide analyst note" : "Show analyst note"}
            </button>
            {open && (
              <p id={`${signal.id}-detail`} className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-zinc-600">
                {signal.detail}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
