"use client";

import { PAYLOAD_FIELDS } from "../data";
import { Checkbox, FieldError, SegmentedControl } from "../ui";
import type { WizardState } from "../types";

export function Step4Payload({
  state,
  update,
  errors,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  errors: string[];
}) {
  function toggleField(fieldId: string, checked: boolean) {
    update({ customFields: checked ? [...state.customFields, fieldId] : state.customFields.filter((f) => f !== fieldId) });
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Payload template</p>
        <SegmentedControl
          label="Payload template"
          value={state.payloadTemplate}
          onChange={(v) => update({ payloadTemplate: v })}
          options={[
            { value: "full", label: "Full payload" },
            { value: "minimal", label: "Minimal" },
            { value: "custom", label: "Custom" },
          ]}
        />
      </div>

      {state.payloadTemplate === "custom" ? (
        <div>
          <p className="mb-2 text-[12.5px] font-medium text-zinc-300">Fields to include</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PAYLOAD_FIELDS.map((field) => (
              <Checkbox
                key={field.id}
                id={`field-${field.id}`}
                checked={state.customFields.includes(field.id)}
                onChange={(checked) => toggleField(field.id, checked)}
                label={field.label}
              />
            ))}
          </div>
          {errors[0] ? <FieldError>{errors[0]}</FieldError> : null}
        </div>
      ) : (
        <p className="text-[12.5px] text-zinc-400">
          {state.payloadTemplate === "full"
            ? "Every field on the object is included — the safest default for most integrations."
            : "Only the object ID and status are included, for lightweight consumers."}
        </p>
      )}
    </div>
  );
}
