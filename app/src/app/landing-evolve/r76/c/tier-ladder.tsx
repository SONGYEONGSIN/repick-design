"use client";

import { Check, Lock } from "lucide-react";
import { RESERVE_TIERS } from "./data";
import { ROSE, ROSE_BRIGHT } from "./tokens";

type RungState = "cleared" | "active" | "locked";

function stateFor(index: number, tierIndex: number): RungState {
  if (index < tierIndex) return "cleared";
  if (index === tierIndex) return "active";
  return "locked";
}

/**
 * The reserve-tier ladder. It takes the same `tierIndex` the probability bar's sibling number
 * came from and nothing else — rungs below the current one read as cleared, the current one is
 * lit, everything above stays dim and padlocked. Plain stacked `div`s rather than a `ul`, so
 * there's no native list semantics to override with a custom role.
 */
export function TierLadder({ tierIndex }: { tierIndex: number }) {
  return (
    <div>
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
        Reserve call ladder
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RESERVE_TIERS.map((tier, index) => {
          const state = stateFor(index, tierIndex);
          return (
            <div
              key={tier.id}
              className={`rounded-lg border p-2.5 ${
                state === "active"
                  ? "border-transparent"
                  : state === "cleared"
                    ? "border-zinc-700 bg-zinc-900/60"
                    : "border-zinc-800 bg-transparent"
              }`}
              style={state === "active" ? { backgroundColor: ROSE } : undefined}
            >
              <div className="flex items-center gap-1.5">
                {state === "locked" ? (
                  <Lock aria-hidden className="h-3 w-3 text-zinc-400" />
                ) : (
                  <Check
                    aria-hidden
                    className="h-3 w-3"
                    style={{ color: state === "active" ? "#FFFFFF" : ROSE_BRIGHT }}
                  />
                )}
                <span
                  className={`text-xs font-semibold ${
                    state === "active"
                      ? "text-white"
                      : state === "cleared"
                        ? "text-zinc-200"
                        : "text-zinc-400"
                  }`}
                >
                  {tier.label}
                </span>
              </div>
              {/* Active rung's secondary line is white-on-fill (5.31:1) rather than dark ink
                  (3.70:1) — at this 11px weight, dark ink on the rose fill clears large-text AA
                  only, not body text, so white is the one that actually passes here. */}
              <p
                className={`mt-1 text-[11px] ${
                  state === "active"
                    ? "text-white"
                    : state === "cleared"
                      ? "text-zinc-400"
                      : "text-zinc-400"
                }`}
              >
                {state === "locked" ? "Locked" : state === "active" ? "Current" : "Cleared"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
