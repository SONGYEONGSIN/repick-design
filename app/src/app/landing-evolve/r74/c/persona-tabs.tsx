"use client";

import { useRef, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { PERSONAS, type PersonaId } from "./data";
import { ACCENT, FOCUS_RING, INK } from "./tokens";

interface PersonaTabsProps {
  activeId: PersonaId;
  onChange: (id: PersonaId) => void;
  panelId: string;
}

/** Real `role="tablist"`/`role="tab"` with roving tabindex: only the selected tab is in the tab
 *  order, Left/Right/Home/End move focus AND selection together (single-select tablist, automatic
 *  activation — appropriate here since the "panel" is just emphasis order, not a slow fetch). */
export function PersonaTabs({ activeId, onChange, panelId }: PersonaTabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function focusAndSelect(id: PersonaId) {
    onChange(id);
    refs.current[id]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = PERSONAS.length;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusAndSelect(PERSONAS[(index + 1) % count].id);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusAndSelect(PERSONAS[(index - 1 + count) % count].id);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusAndSelect(PERSONAS[0].id);
    } else if (event.key === "End") {
      event.preventDefault();
      focusAndSelect(PERSONAS[count - 1].id);
    }
  }

  return (
    <div
      role="tablist"
      aria-label="View matches as"
      className="inline-flex gap-1 rounded-full border border-zinc-200 bg-zinc-100 p-1"
    >
      {PERSONAS.map((persona, index) => {
        const selected = persona.id === activeId;
        return (
          <button
            key={persona.id}
            ref={(el) => {
              refs.current[persona.id] = el;
            }}
            role="tab"
            id={`tab-${persona.id}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(persona.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${FOCUS_RING}`}
            style={{
              backgroundColor: selected ? ACCENT : "transparent",
              color: selected ? "#ffffff" : INK,
            }}
          >
            {selected ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /> : null}
            {persona.label}
          </button>
        );
      })}
    </div>
  );
}
