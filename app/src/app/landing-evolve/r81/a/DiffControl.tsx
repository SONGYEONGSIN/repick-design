"use client";

import { ArrowLeftRight } from "lucide-react";
import { PAIR_ORDER, PAIRS, type PairId } from "./data";
import { ACCENT_FILL, ON_ACCENT_TEXT, FOCUS_RING, FOCUS_RING_ON_ACCENT } from "./tokens";

/**
 * The single control behind the whole page's "manipulation = value realized" mechanism: which two
 * columns (seller claim / AI-verified / market average) are being diffed. The SAME state, lifted to
 * Client.tsx, drives the hero's compact stat, the full ledger in the value section, and the
 * closing CTA's quoted sentence — nothing downstream is a second, disconnected copy of this control.
 */
export function DiffControl({
  value,
  onChange,
  labelledBy,
  size = "md",
}: {
  value: PairId;
  onChange: (next: PairId) => void;
  labelledBy: string;
  size?: "md" | "sm";
}) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="inline-flex flex-wrap gap-1.5">
      {PAIR_ORDER.map((id) => {
        const active = id === value;
        const pair = PAIRS[id];
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${
              size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-2 text-[13px]"
            } ${
              active
                ? `${ACCENT_FILL} ${ON_ACCENT_TEXT} border-transparent ${FOCUS_RING_ON_ACCENT}`
                : `border-[#E4DFD4] bg-white text-[#15140F] hover:border-[#A8430F] ${FOCUS_RING}`
            }`}
          >
            <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
            {pair.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
