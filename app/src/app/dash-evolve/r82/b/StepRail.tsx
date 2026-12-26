"use client";

import { AlertCircle, Check, Circle, Lock } from "lucide-react";
import { STEPS } from "./data";
import { FOCUS_RING_INSET } from "./focus";
import { Progress } from "./ui";
import type { StepStatus } from "./types";

export function StepRail({
  currentStep,
  statusFor,
  unlockedUpTo,
  onSelect,
}: {
  currentStep: number;
  statusFor: (stepId: number) => StepStatus;
  unlockedUpTo: number;
  onSelect: (stepId: number) => void;
}) {
  const completedCount = STEPS.filter((s) => statusFor(s.id) === "complete").length;
  const percent = (completedCount / STEPS.length) * 100;

  return (
    <nav aria-label="Setup steps" className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Step {currentStep} of {STEPS.length}
        </span>
        <span className="text-[11px] tabular-nums text-zinc-400">{Math.round(percent)}% complete</span>
      </div>
      <Progress value={percent} className="mb-4" />

      {/* Mobile / tablet: a compact row of step dots — fixed width, no horizontal scroll (the
          route already has one overflow-x-auto container, the endpoints table, and a second
          independently-scrolling wide container on the same page is avoided deliberately). */}
      <ol className="flex items-center gap-1 lg:hidden">
        {STEPS.map((step) => {
          const status = statusFor(step.id);
          const reachable = step.id <= unlockedUpTo;
          return (
            <li key={step.id} className="min-w-0 flex-1">
              <button
                type="button"
                aria-current={status === "active" ? "step" : undefined}
                aria-label={`Step ${step.id}: ${step.title} — ${stepStatusLabel(status, reachable)}`}
                onClick={() => reachable && onSelect(step.id)}
                className={`${FOCUS_RING_INSET} mx-auto flex items-center justify-center rounded-lg py-1.5 transition-colors ${
                  status === "active" ? "bg-rose-500/10" : reachable ? "hover:bg-white/5" : "cursor-default"
                }`}
              >
                <StepIcon status={status} />
              </button>
            </li>
          );
        })}
      </ol>

      {/* Desktop: full vertical rail with title + status line per step. */}
      <ol className="hidden lg:block lg:space-y-0.5">
        {STEPS.map((step) => {
          const status = statusFor(step.id);
          const reachable = step.id <= unlockedUpTo;
          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                aria-current={status === "active" ? "step" : undefined}
                onClick={() => reachable && onSelect(step.id)}
                className={`${FOCUS_RING_INSET} group flex w-full min-w-0 items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors ${
                  status === "active" ? "bg-rose-500/10" : reachable ? "hover:bg-white/5" : "cursor-default"
                }`}
              >
                <StepIcon status={status} />
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate text-[13px] font-medium ${
                      status === "active"
                        ? "text-rose-200"
                        : status === "error"
                          ? "text-rose-300"
                          : status === "complete"
                            ? "text-zinc-100"
                            : "text-zinc-400"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="block text-[11.5px] text-zinc-400">{stepStatusLabel(status, reachable)}</span>
                </span>
                {!reachable ? <Lock aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" /> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function stepStatusLabel(status: StepStatus, reachable: boolean): string {
  if (status === "error") return "Needs attention";
  if (status === "complete") return "Complete";
  if (status === "active") return "In progress";
  return reachable ? "Up next" : "Locked";
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "complete") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
        <Check aria-hidden="true" className="size-3.5" />
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-400/15 text-rose-300">
        <AlertCircle aria-hidden="true" className="size-3.5" />
      </span>
    );
  }
  if (status === "active") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-rose-400 text-rose-400">
        <Circle aria-hidden="true" className="size-2 fill-current" />
      </span>
    );
  }
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-500">
      <Circle aria-hidden="true" className="size-2" />
    </span>
  );
}
