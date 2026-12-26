"use client";

import { FieldError, FieldLabel, SegmentedControl, TextInput } from "../ui";
import type { WizardState } from "../types";

function worstCaseWindow(maxAttempts: number, backoff: WizardState["backoff"], timeoutSeconds: number): number {
  let total = 0;
  for (let i = 0; i < maxAttempts; i++) {
    total += timeoutSeconds;
    total += backoff === "exponential" ? Math.min(60, 2 ** i) : 10;
  }
  return total;
}

export function Step5Retry({
  state,
  update,
  errors,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  errors: string[];
}) {
  const attemptsError = errors.find((e) => e.toLowerCase().includes("attempts"));
  const timeoutError = errors.find((e) => e.toLowerCase().includes("timeout"));
  const window = worstCaseWindow(state.maxAttempts, state.backoff, state.timeoutSeconds);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="max-attempts">Max delivery attempts</FieldLabel>
          <TextInput
            id="max-attempts"
            type="number"
            min={1}
            max={10}
            value={state.maxAttempts}
            onChange={(e) => update({ maxAttempts: Number(e.target.value) })}
            invalid={Boolean(attemptsError)}
            className="tabular-nums"
          />
          {attemptsError ? <FieldError>{attemptsError}</FieldError> : <p className="mt-1.5 text-[11.5px] text-zinc-400">Between 1 and 10 attempts.</p>}
        </div>
        <div>
          <FieldLabel htmlFor="timeout-seconds">Request timeout (seconds)</FieldLabel>
          <TextInput
            id="timeout-seconds"
            type="number"
            min={5}
            max={120}
            value={state.timeoutSeconds}
            onChange={(e) => update({ timeoutSeconds: Number(e.target.value) })}
            invalid={Boolean(timeoutError)}
            className="tabular-nums"
          />
          {timeoutError ? <FieldError>{timeoutError}</FieldError> : <p className="mt-1.5 text-[11.5px] text-zinc-400">Between 5 and 120 seconds.</p>}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Backoff strategy</p>
        <SegmentedControl
          label="Backoff strategy"
          value={state.backoff}
          onChange={(v) => update({ backoff: v })}
          options={[
            { value: "fixed", label: "Fixed — 10s between tries" },
            { value: "exponential", label: "Exponential" },
          ]}
        />
      </div>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
        <p className="text-[12.5px] text-zinc-300">
          Worst case, Hooksmith will keep retrying for up to{" "}
          <span className="tabular-nums font-medium text-zinc-50">{window}s</span> before marking the delivery failed.
        </p>
      </div>
    </div>
  );
}
