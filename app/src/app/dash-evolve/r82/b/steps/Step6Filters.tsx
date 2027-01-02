"use client";

import { FieldError, FieldLabel, SegmentedControl, Select, TextInput } from "../ui";
import type { WizardState } from "../types";

export function Step6Filters({
  state,
  update,
  errors,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  errors: string[];
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Delivery condition</p>
        <SegmentedControl
          label="Delivery condition"
          value={state.filterCondition}
          onChange={(v) => update({ filterCondition: v })}
          options={[
            { value: "none", label: "No filter" },
            { value: "amount_gt", label: "Amount greater than" },
            { value: "status_eq", label: "Status equals" },
          ]}
        />
      </div>

      {state.filterCondition === "amount_gt" ? (
        <div className="max-w-xs">
          <FieldLabel htmlFor="filter-amount">Minimum amount (USD)</FieldLabel>
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-zinc-400">$</span>
            <TextInput
              id="filter-amount"
              inputMode="decimal"
              value={state.filterAmount}
              onChange={(e) => update({ filterAmount: e.target.value })}
              placeholder="50.00"
              invalid={errors.length > 0}
              className="tabular-nums"
            />
          </div>
          {errors[0] ? <FieldError>{errors[0]}</FieldError> : null}
        </div>
      ) : null}

      {state.filterCondition === "status_eq" ? (
        <div className="max-w-xs">
          <FieldLabel htmlFor="filter-status">Status</FieldLabel>
          <Select id="filter-status" value={state.filterStatus} onChange={(e) => update({ filterStatus: e.target.value as WizardState["filterStatus"] })}>
            <option value="succeeded">succeeded</option>
            <option value="failed">failed</option>
            <option value="refunded">refunded</option>
          </Select>
        </div>
      ) : null}

      {state.filterCondition === "none" ? (
        <p className="text-[12.5px] text-zinc-400">Every matching event will be delivered, with no additional conditions.</p>
      ) : null}
    </div>
  );
}
