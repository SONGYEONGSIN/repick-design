"use client";

import { EVENT_CATALOG, EVENT_GROUPS } from "../data";
import { Checkbox } from "../ui";
import type { WizardState } from "../types";

export function Step1Events({ state, update }: { state: WizardState; update: (patch: Partial<WizardState>) => void }) {
  function toggle(eventId: string, checked: boolean) {
    update({ events: checked ? [...state.events, eventId] : state.events.filter((e) => e !== eventId) });
  }

  return (
    <div>
      <p className="mb-4 text-[13px] text-zinc-400">
        Hooksmith sends an HTTP request every time one of these events happens in {" "}
        <span className="text-zinc-200">Northfield Ledger</span>. Pick every event this endpoint should receive.
      </p>
      <div className="space-y-5">
        {EVENT_GROUPS.map((group) => (
          <div key={group}>
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">{group}</h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EVENT_CATALOG.filter((e) => e.group === group).map((event) => (
                <Checkbox
                  key={event.id}
                  id={`event-${event.id}`}
                  checked={state.events.includes(event.id)}
                  onChange={(checked) => toggle(event.id, checked)}
                  label={<code className="font-mono text-[12.5px] text-zinc-200">{event.label}</code>}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[12px] text-zinc-400">
        <span className="tabular-nums font-medium text-zinc-200">{state.events.length}</span> event{state.events.length === 1 ? "" : "s"} selected
      </p>
    </div>
  );
}
