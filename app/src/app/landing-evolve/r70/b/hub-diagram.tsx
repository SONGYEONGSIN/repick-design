"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { Hub } from "./data";
import { LAB_NODE } from "./data";
import { ACCENT, ACCENT_SOFT_BG, INK } from "./tokens";

interface HubDiagramProps {
  hubs: Hub[];
  selectedId: string;
  onSelect: (id: string) => void;
  // Caps this diagram's mobile (`<sm`) rendered size so the whole hero proof card fits above the
  // 390px fold without scrolling. `sm:`/`lg:` are unaffected either way — same 440px cap as
  // before this prop existed.
  compact?: boolean;
}

// A generative, deterministic stylized diagram — invented hub names on an invented layout, not a
// real geographic projection and not a map-tile library. Six fixed coordinate pairs, one dashed
// line per hub back to the central lab node, drawn once from literal data. The decorative SVG
// underneath is `aria-hidden`; the pins themselves are plain `<button>` elements layered on top,
// so there is no focusable SVG node with an invisible sibling ring — the brief's named failure
// mode for this exact device.
// Every muted caption in here is zinc-600, not the usual zinc-500, because this diagram is only
// ever rendered inside hero.tsx's teal-tinted result panel — the one surface on this route where
// the secondary-text contrast floor steps up.
export function HubDiagram({ hubs, selectedId, onSelect, compact }: HubDiagramProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <div
      className={`relative mx-auto aspect-square w-full select-none ${compact ? "max-w-[190px] sm:max-w-[440px]" : "max-w-[440px]"}`}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        {hubs.map((hub) => {
          const isSelected = hub.id === selectedId;
          return (
            <g key={hub.id}>
              <circle
                cx={hub.x}
                cy={hub.y}
                r={isSelected ? 13 : 10}
                fill={isSelected ? ACCENT_SOFT_BG : "rgba(24,24,27,0.03)"}
                stroke={isSelected ? ACCENT : "#E4E4E7"}
                strokeWidth={0.5}
              />
              <line
                x1={LAB_NODE.x}
                y1={LAB_NODE.y}
                x2={hub.x}
                y2={hub.y}
                stroke={isSelected ? ACCENT : "#D4D4D8"}
                strokeWidth={isSelected ? 0.7 : 0.4}
                strokeDasharray="2.4 2.2"
              />
            </g>
          );
        })}
        <rect
          x={LAB_NODE.x - 3}
          y={LAB_NODE.y - 3}
          width={6}
          height={6}
          rx={1.2}
          fill={INK}
          transform={`rotate(45 ${LAB_NODE.x} ${LAB_NODE.y})`}
        />
      </svg>

      <div
        aria-hidden="true"
        className="absolute flex -translate-x-1/2 -translate-y-[160%] flex-col items-center whitespace-nowrap"
        style={{ left: `${LAB_NODE.x}%`, top: `${LAB_NODE.y}%` }}
      >
        <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
          {LAB_NODE.label}
        </span>
      </div>

      <div
        role="group"
        aria-label="Pick an inspection hub"
        className="absolute inset-0"
      >
        {hubs.map((hub) => {
          const isSelected = hub.id === selectedId;
          const isFocused = focusedId === hub.id;
          return (
            <button
              key={hub.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(hub.id)}
              onFocus={() => setFocusedId(hub.id)}
              onBlur={() => setFocusedId((cur) => (cur === hub.id ? null : cur))}
              // Inline style directly on the focused element — not a sibling ring — per the
              // brief's note that a sibling-rendered ring is invisible to the focus checker.
              style={{
                left: `${hub.x}%`,
                top: `${hub.y}%`,
                outline: isFocused ? `2px solid ${ACCENT}` : "none",
                outlineOffset: "3px",
              }}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl px-1.5 py-1"
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full border transition-colors"
                style={{
                  backgroundColor: isSelected ? ACCENT : "#FFFFFF",
                  borderColor: isSelected ? ACCENT : "#A1A1AA",
                  borderWidth: isSelected ? 0 : 1.5,
                }}
              >
                {isSelected ? <Check className="h-3 w-3 text-white" aria-hidden="true" strokeWidth={3} /> : null}
              </span>
              <span className="flex flex-col items-center leading-tight">
                <span
                  className="whitespace-nowrap text-[11px] font-extrabold"
                  style={{ color: isSelected ? ACCENT : INK }}
                >
                  {hub.name}
                  {isSelected ? <span className="sr-only">, selected</span> : null}
                </span>
                <span className="whitespace-nowrap text-[9px] font-normal text-zinc-600">{hub.tag}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
