"use client";

import { CheckCircle2, Rocket } from "lucide-react";
import { PrimaryButton, SecondaryButton, SegmentedControl } from "../ui";
import type { WizardState } from "../types";

export function Step8Activate({
  state,
  update,
  onCreate,
  onReset,
  created,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  onCreate: () => void;
  onReset: () => void;
  created: boolean;
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Initial state</p>
        <SegmentedControl
          label="Initial state"
          value={state.activateImmediately ? "active" : "draft"}
          onChange={(v) => update({ activateImmediately: v === "active" })}
          options={[
            { value: "active", label: "Activate immediately" },
            { value: "draft", label: "Save as draft" },
          ]}
        />
        <p className="mt-2 text-[11.5px] text-zinc-400">
          {state.activateImmediately
            ? "Hooksmith starts delivering matching events to this endpoint right away."
            : "The endpoint is saved but stays paused until you activate it from the endpoints list."}
        </p>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <p className="mb-3 text-[13px] text-zinc-200">
          {state.endpointName.trim() || "This endpoint"} is configured and ready to {state.activateImmediately ? "go live" : "be saved as a draft"}.
        </p>
        {created ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-300">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Endpoint created
            </span>
            <SecondaryButton onClick={onReset}>Configure another endpoint</SecondaryButton>
          </div>
        ) : (
          <PrimaryButton onClick={onCreate}>
            <Rocket aria-hidden="true" className="size-3.5" />
            Create endpoint
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
