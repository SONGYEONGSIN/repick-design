"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { CHECKPOINTS, POINTS_PER_CHECK, type CheckpointId } from "./data";
import { ACCENT, ACCENT_SOFT_BG, ACCENT_TINT, BORDER, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_WIDTH_CHECK } from "./tokens";

interface TrustChecklistProps {
  revealed: ReadonlySet<CheckpointId>;
  onToggle: (id: CheckpointId) => void;
}

/**
 * The core device: a vertical, order-independent list of 5 checkpoints. Each one starts
 * collapsed; tapping a collapsed row opens it (revealing one concrete proof line) and tapping an
 * open row closes it again — there is no sequence requirement and no "undo everything" control,
 * just 5 independent toggles. The trust score read everywhere else on the page is simply
 * `revealed.size * 20`, so the set this component reports IS the only state that matters.
 */
export function TrustChecklist({ revealed, onToggle }: TrustChecklistProps) {
  const reduced = useReducedMotion();

  return (
    <ul className="flex flex-col gap-2.5" role="list">
      {CHECKPOINTS.map((cp) => {
        const isOpen = revealed.has(cp.id);
        const panelId = `checkpoint-panel-${cp.id}`;
        const Icon = cp.Icon;

        return (
          <li key={cp.id} className="rounded-xl" style={{ border: `1px solid ${isOpen ? ACCENT : BORDER}`, backgroundColor: isOpen ? ACCENT_SOFT_BG : "transparent" }}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => onToggle(cp.id)}
              className={`flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left ${FOCUS_RING}`}
            >
              <span
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                style={{ border: `1px solid ${isOpen ? ACCENT : BORDER}`, backgroundColor: isOpen ? ACCENT : "transparent" }}
              >
                <Icon className="h-4 w-4" style={{ color: isOpen ? ON_ACCENT_TEXT : ACCENT_TINT }} aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold leading-[1.3]" style={{ color: FG }}>
                    {cp.label}
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold tabular-nums" style={{ color: isOpen ? ACCENT_TINT : MUTED }}>
                    +{POINTS_PER_CHECK}
                  </span>
                </span>
                {!isOpen ? (
                  <span className={`mt-1 block text-[12.5px] font-normal leading-[1.5] ${PROSE_WIDTH_CHECK}`} style={{ color: MUTED }}>
                    {cp.teaser}
                  </span>
                ) : null}
              </span>

              <ChevronDown
                className={`mt-1 h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                style={{ color: MUTED }}
                aria-hidden="true"
              />
            </button>

            {!isOpen ? (
              // Kept in the DOM (just empty) so the button's aria-controls always resolves to a
              // real element, even while the panel is collapsed.
              <div id={panelId} className="hidden" />
            ) : reduced ? (
              <div id={panelId} className="px-3.5 pb-3.5 pl-[3.25rem]">
                <p className={`text-[14px] font-normal leading-[1.6] ${PROSE_WIDTH_CHECK}`} style={{ color: FG }}>
                  {cp.detail}
                </p>
              </div>
            ) : (
              <motion.div
                id={panelId}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden px-3.5 pl-[3.25rem]"
              >
                <p className={`pb-3.5 text-[14px] font-normal leading-[1.6] ${PROSE_WIDTH_CHECK}`} style={{ color: FG }}>
                  {cp.detail}
                </p>
              </motion.div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
