"use client";

import { ArrowRight, Radar } from "lucide-react";
import type { HoverTarget } from "./SankeyDiagram";
import { usd } from "./data";
import { cx, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT } from "./tokens";
import { Card, CardHead } from "./ui";

/**
 * Ephemeral selection axis. This card reads ONLY `hoverTarget`, which SankeyDiagram reports on
 * pointer hover or keyboard focus and clears again on leave/blur — nothing here persists, and
 * nothing here is read by PinnedNodePanel.tsx. The two cards share no state and no prop name.
 */
export default function FlowInspector({ hoverTarget }: { hoverTarget: HoverTarget | null }) {
  return (
    <Card>
      <CardHead title="Live inspector" Icon={Radar} hint="Updates instantly on hover or keyboard focus, then clears — nothing here is saved." />
      {!hoverTarget ? (
        <p className={cx("mt-4 text-xs font-normal leading-relaxed", TEXT_SECONDARY)}>
          Hover or tab onto a node or ribbon in the diagram — or onto a row&rsquo;s preview button in Flow data — to see it here.
        </p>
      ) : hoverTarget.kind === "node" ? (
        <div className="mt-3">
          <p className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>{hoverTarget.columnLabel}</p>
          <p className={cx("mt-0.5 truncate text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>{hoverTarget.label}</p>
          <p className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums", TEXT_PRIMARY)}>{usd(hoverTarget.value)}</p>
        </div>
      ) : (
        <div className="mt-3">
          <p className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>{hoverTarget.layerLabel}</p>
          <div className="mt-1 flex min-w-0 items-center gap-1.5">
            <span className={cx("min-w-0 truncate text-sm font-medium", TEXT_PRIMARY)}>{hoverTarget.sourceLabel}</span>
            <ArrowRight size={13} aria-hidden="true" className={TEXT_SECONDARY_TINT} />
            <span className={cx("min-w-0 truncate text-sm font-medium", TEXT_PRIMARY)}>{hoverTarget.targetLabel}</span>
          </div>
          <p className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums", TEXT_PRIMARY)}>{usd(hoverTarget.value)}</p>
        </div>
      )}
    </Card>
  );
}
