"use client";

import { Pin, PinOff } from "lucide-react";
import type { Alert } from "./data";
import { BORDER, FOCUS, HOVER_BG, PANEL_BG, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";

/**
 * Independent sync axis #2 (persisting, click-driven): reads ONLY the
 * `pinnedAlert` object AlertsTable's pin button sets. It never reads
 * `selectedIncidentId`, so switching which incident is open in the detail pane
 * does not touch this card — pinning survives navigation until explicitly
 * unpinned or replaced by pinning a different alert. This is deliberately a
 * different mechanism from the ephemeral hover-preview pill in the topbar
 * (which reads `previewIncident` and clears itself on mouseleave/blur): one
 * persists across navigation, the other never persists at all.
 */
export default function PinnedAlertCard({ pinned, onUnpin }: { pinned: { incidentId: string; alert: Alert } | null; onUnpin: () => void }) {
  return (
    <div className={cx("shrink-0 rounded-2xl border p-3.5", BORDER, PANEL_BG)}>
      <div className="flex items-center gap-1.5">
        <Pin size={13} aria-hidden="true" className="text-amber-400" />
        <h2 className={cx("text-xs font-semibold uppercase tracking-[0.06em]", TEXT_PRIMARY)}>Pinned alert</h2>
      </div>
      {pinned ? (
        <div className="mt-2 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className={cx("line-clamp-2 text-sm font-medium leading-snug", TEXT_PRIMARY)}>{pinned.alert.title}</p>
            <p className={cx("mt-1 truncate text-[11px] font-normal", TEXT_AUX)}>
              {pinned.incidentId} · {pinned.alert.source} · fired {pinned.alert.firedLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onUnpin}
            aria-label={`Unpin ${pinned.alert.title}`}
            className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", TEXT_MUTED, HOVER_BG, TRANSITION, FOCUS)}
          >
            <PinOff size={14} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className={cx("mt-2 text-xs font-normal leading-relaxed", TEXT_AUX)}>
          Pin an alert from the Alerts tab to keep it visible here while you navigate between incidents.
        </p>
      )}
    </div>
  );
}
