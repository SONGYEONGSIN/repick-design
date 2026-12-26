"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FOCUS_RING } from "../../lib/focus";

export interface TabItem {
  id: string;
  label: string;
  panel: ReactNode;
}

export function Tabs({ items, ariaLabel }: { items: TabItem[]; ariaLabel: string }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function focusTab(index: number) {
    const normalized = (index + items.length) % items.length;
    tabRefs.current[normalized]?.focus();
    setActiveId(items[normalized].id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusTab(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusTab(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(items.length - 1);
    }
  }

  return (
    <div>
      <div role="tablist" aria-label={ariaLabel} className="flex items-center gap-1 border-b border-white/10">
        {items.map((item, index) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`${FOCUS_RING} relative px-3 py-2 text-sm font-medium motion-safe:transition-colors motion-safe:duration-150 ${
                active ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {item.label}
              {active ? (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-violet-400" />
              ) : null}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          id={`${baseId}-panel-${item.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={item.id !== activeId}
          className="pt-4"
        >
          {item.id === activeId ? item.panel : null}
        </div>
      ))}
    </div>
  );
}
