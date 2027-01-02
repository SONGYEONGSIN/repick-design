"use client";

import { FieldError, FieldLabel, SegmentedControl, TextInput } from "../ui";
import type { WizardState } from "../types";

export function Step2Destination({
  state,
  update,
  errors,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  errors: string[];
}) {
  const nameError = errors.find((e) => e.toLowerCase().includes("name"));
  const urlError = errors.find((e) => e.toLowerCase().includes("url"));

  return (
    <div className="space-y-5">
      <div>
        <FieldLabel htmlFor="endpoint-name">Endpoint name</FieldLabel>
        <TextInput
          id="endpoint-name"
          value={state.endpointName}
          onChange={(e) => update({ endpointName: e.target.value })}
          placeholder="e.g. Finance warehouse sync"
          invalid={Boolean(nameError)}
          aria-describedby={nameError ? "endpoint-name-error" : undefined}
        />
        {nameError ? <FieldError>{nameError}</FieldError> : null}
      </div>

      <div>
        <FieldLabel htmlFor="endpoint-url">Destination URL</FieldLabel>
        <TextInput
          id="endpoint-url"
          value={state.url}
          onChange={(e) => update({ url: e.target.value })}
          placeholder="https://your-service.example/webhooks/hooksmith"
          invalid={Boolean(urlError)}
          aria-describedby={urlError ? "endpoint-url-error" : undefined}
        />
        {urlError ? <FieldError>{urlError}</FieldError> : <p className="mt-1.5 text-[11.5px] text-zinc-400">Must be a public https:// address that returns 2xx within your timeout.</p>}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">HTTP method</p>
          <SegmentedControl
            label="HTTP method"
            value={state.method}
            onChange={(v) => update({ method: v })}
            options={[
              { value: "POST", label: "POST" },
              { value: "PUT", label: "PUT" },
            ]}
          />
        </div>
        <div>
          <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Content type</p>
          <SegmentedControl
            label="Content type"
            value={state.contentType}
            onChange={(v) => update({ contentType: v })}
            options={[
              { value: "application/json", label: "JSON" },
              { value: "application/x-www-form-urlencoded", label: "Form-encoded" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
