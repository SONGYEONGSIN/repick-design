"use client";

import { Pin, PinOff, Waves } from "lucide-react";
import { Model, nodeSummary, usd } from "./data";
import { BORDER, cx, FOCUS, SURFACE_TINT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT, TRANSITION } from "./tokens";
import { Card, CardHead, Progress } from "./ui";

/**
 * Persistent selection axis. This card reads ONLY `pinnedId`, set exclusively by clicking (or
 * Enter/Space on) a node in SankeyDiagram, and it stays on screen until cleared — it has no idea
 * whether anything is currently being hovered. FlowInspector.tsx is the other half of the sync and
 * reads a completely separate piece of state (`hoverTarget`); neither component imports or passes
 * the other's prop.
 */
export default function PinnedNodePanel({ pinnedId, model, onClear }: { pinnedId: string | null; model: Model; onClear: () => void }) {
  const summary = pinnedId ? nodeSummary(pinnedId, model) : null;

  return (
    <Card>
      <CardHead
        title="Pinned node"
        Icon={Pin}
        hint="Click any node in the flow diagram to hold its breakdown here — it stays put while you keep exploring."
      />
      {!summary ? (
        <div className={cx("mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center", BORDER)}>
          <Waves size={18} aria-hidden="true" className={TEXT_SECONDARY} />
          <p className={cx("text-xs font-normal leading-relaxed", TEXT_SECONDARY)}>Nothing pinned yet. Select a node to inspect its upstream and downstream flows.</p>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>{summary.columnLabel}</p>
              <p className={cx("mt-0.5 truncate text-base font-semibold tracking-tight", TEXT_PRIMARY)}>{summary.label}</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className={cx("flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium", BORDER, TEXT_SECONDARY_TINT, TRANSITION, FOCUS, "hover:bg-zinc-100")}
            >
              <PinOff size={12} aria-hidden="true" />
              Unpin
            </button>
          </div>

          <p className={cx("mt-3 text-2xl font-semibold leading-none tracking-tight tabular-nums", TEXT_PRIMARY)}>{usd(summary.value)}</p>
          <p className={cx("mt-1.5 text-xs font-normal", TEXT_SECONDARY)}>{((summary.value / summary.columnTotal) * 100).toFixed(1)}% of total attributed pipeline</p>
          <div className="mt-2">
            <Progress value={summary.value / summary.columnTotal} />
          </div>

          {summary.incoming.length > 0 ? (
            <div className="mt-4">
              <p className={cx("mb-1.5 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Fed by</p>
              <ul className="flex flex-col gap-1">
                {summary.incoming.map((item) => (
                  <li key={item.label} className={cx("flex items-center justify-between gap-2 rounded-lg px-2 py-1.5", SURFACE_TINT)}>
                    <span className={cx("min-w-0 truncate text-xs font-normal", TEXT_PRIMARY)}>{item.label}</span>
                    <span className={cx("shrink-0 text-xs font-medium tabular-nums", TEXT_SECONDARY_TINT)}>{usd(item.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {summary.outgoing.length > 0 ? (
            <div className="mt-4">
              <p className={cx("mb-1.5 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Flows into</p>
              <ul className="flex flex-col gap-1">
                {summary.outgoing.map((item) => (
                  <li key={item.label} className={cx("flex items-center justify-between gap-2 rounded-lg px-2 py-1.5", SURFACE_TINT)}>
                    <span className={cx("min-w-0 truncate text-xs font-normal", TEXT_PRIMARY)}>{item.label}</span>
                    <span className={cx("shrink-0 text-xs font-medium tabular-nums", TEXT_SECONDARY_TINT)}>{usd(item.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}
