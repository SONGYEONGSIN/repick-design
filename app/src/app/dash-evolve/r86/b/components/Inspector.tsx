"use client";

import { useEffect, useRef } from "react";
import { X, Package, Hash, UserRound, Calendar, Layers } from "lucide-react";
import { STAGES, techById, isOverdue, type Unit } from "../lib/data";
import { CostChart } from "./CostChart";
import { GradeBadge, DaysBadge, InitialsAvatar, FOCUS_RING } from "./ui";
import { useMediaQuery } from "./useMediaQuery";

/**
 * The single consumer of the fully-resolved pinned unit. Everything else on
 * this page (the board, the header strip) only ever sees the raw id — this
 * panel is where the id is turned into a real object and rendered in full.
 * Persistent flex pane at `xl:` and up; a slide-over drawer (with backdrop,
 * Escape-to-close, and a visible close button) below that, since a 5-column
 * board plus a persistent 360px pane doesn't fit at 1280/1366 without the
 * board losing its own usable width.
 */
export function Inspector({ unit, open, onClose }: { unit: Unit | null; open: boolean; onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // At `xl:` and up the panel is always the persistent, interactive pane
  // regardless of `open` (a mobile-drawer-only flag); below `xl:` it slides
  // off-screen when closed, and must also drop out of the tab order and
  // accessibility tree then, or a sighted mouse user tabbing past it would
  // land on fully invisible, off-screen controls.
  const isDesktopPane = useMediaQuery("(min-width: 1280px)");
  const hiddenFromAssistiveTech = !isDesktopPane && !open;

  useEffect(() => {
    if (!open) return;
    // No-ops at `xl:` and up, where this button is `xl:hidden` and never
    // rendered as focusable — only moves focus for the below-`xl:` drawer.
    closeButtonRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const stageLabel = unit ? STAGES.find((s) => s.id === unit.stage)?.label ?? unit.stage : "";
  const tech = unit ? techById(unit.techId) : null;
  const overdue = unit ? isOverdue(unit) : false;

  return (
    <>
      {open && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close unit details"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-zinc-950/70 xl:hidden"
        />
      )}
      <aside
        aria-label="Unit details"
        aria-hidden={hiddenFromAssistiveTech}
        inert={hiddenFromAssistiveTech}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-sm translate-x-full flex-col border-l border-white/10 bg-zinc-900 transition-transform duration-200 ease-in-out motion-reduce:transition-none xl:static xl:z-auto xl:w-[360px] xl:shrink-0 xl:translate-x-0 ${
          open ? "translate-x-0" : ""
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4">
          <h2 className="text-sm font-semibold text-zinc-50">{unit ? "Unit details" : "No unit selected"}</h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close unit details"
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50 xl:hidden ${FOCUS_RING}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {!unit || !tech ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 py-16 text-center">
              <Package className="h-5 w-5 text-zinc-400" aria-hidden="true" />
              <p className="max-w-[220px] text-sm font-normal text-zinc-400">
                Pin a card on the board to see its full intake, repair, and cost detail here.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <p className="truncate text-xs font-normal text-zinc-400">
                  {unit.category} · {unit.sku}
                </p>
                <p className="truncate text-base font-semibold text-zinc-50">{unit.brand}</p>
                <p className="text-sm font-normal text-zinc-300">{unit.model}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <GradeBadge grade={unit.grade} />
                  <DaysBadge days={unit.daysInStage} overdue={overdue} />
                </div>
              </div>

              <dl className="mb-4 grid grid-cols-2 gap-x-3 gap-y-3 rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Stage
                </dt>
                <dd className="min-w-0 truncate text-right text-sm font-medium text-zinc-50">{stageLabel}</dd>

                <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Tech
                </dt>
                <dd className="flex min-w-0 items-center justify-end gap-1.5 text-sm font-medium text-zinc-50">
                  <InitialsAvatar initials={tech.initials} size={18} className="text-[9px]" />
                  <span className="min-w-0 truncate">{tech.name}</span>
                </dd>

                <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Intake
                </dt>
                <dd className="whitespace-nowrap text-right text-sm font-medium tabular-nums text-zinc-50">{unit.intakeLabel}</dd>

                <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Hash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  SKU
                </dt>
                <dd className="whitespace-nowrap text-right text-sm font-medium tabular-nums text-zinc-50">{unit.sku}</dd>
              </dl>

              <div className="mb-4">
                <h3 className="mb-1.5 text-xs font-semibold text-zinc-50">Notes</h3>
                <p className="text-sm font-normal text-zinc-300">{unit.notes}</p>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold text-zinc-50">Cost breakdown</h3>
                <CostChart items={unit.costItems} />
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
