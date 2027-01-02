"use client";

import { useState } from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import { Checkbox, FieldError, FieldLabel, SecondaryButton, SegmentedControl, TextInput } from "../ui";
import type { WizardState } from "../types";

// Deterministic rotation — cycles through three fixed secrets instead of calling Math.random.
const SECRET_ROTATION = ["whsec_8f21a0c6e9b347", "whsec_1cde92fa4b0817", "whsec_5b63a7d0e2f194"];

export function Step3Auth({
  state,
  update,
  errors,
}: {
  state: WizardState;
  update: (patch: Partial<WizardState>) => void;
  errors: string[];
}) {
  const [rotationIndex, setRotationIndex] = useState(0);
  const tokenError = errors.find((e) => e.toLowerCase().includes("bearer"));
  const riskError = errors.find((e) => e.toLowerCase().includes("acknowledge"));

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1.5 text-[12.5px] font-medium text-zinc-300">Authentication mode</p>
        <SegmentedControl
          label="Authentication mode"
          value={state.authMode}
          onChange={(v) => update({ authMode: v })}
          options={[
            { value: "hmac", label: "HMAC signature" },
            { value: "bearer", label: "Bearer token" },
            { value: "none", label: "None" },
          ]}
        />
      </div>

      {state.authMode === "hmac" ? (
        <div>
          <FieldLabel htmlFor="hmac-secret">Signing secret</FieldLabel>
          <div className="flex items-center gap-2">
            <TextInput id="hmac-secret" readOnly value={state.hmacSecret} className="font-mono" />
            <SecondaryButton
              onClick={() => {
                const next = (rotationIndex + 1) % SECRET_ROTATION.length;
                setRotationIndex(next);
                update({ hmacSecret: SECRET_ROTATION[next] });
              }}
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Regenerate
            </SecondaryButton>
          </div>
          <p className="mt-1.5 text-[11.5px] text-zinc-400">
            Every request includes a <code className="font-mono text-zinc-300">Hooksmith-Signature</code> header computed from this secret.
          </p>
        </div>
      ) : null}

      {state.authMode === "bearer" ? (
        <div>
          <FieldLabel htmlFor="bearer-token">Bearer token</FieldLabel>
          <TextInput
            id="bearer-token"
            value={state.bearerToken}
            onChange={(e) => update({ bearerToken: e.target.value })}
            placeholder="At least 20 characters"
            invalid={Boolean(tokenError)}
          />
          {tokenError ? <FieldError>{tokenError}</FieldError> : null}
        </div>
      ) : null}

      {state.authMode === "none" ? (
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3.5">
          <p className="flex items-start gap-2 text-[12.5px] text-amber-200">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Without a signature or token, anyone who discovers this URL can send fabricated events. Only use this for
            local testing.
          </p>
          <div className="mt-3">
            <Checkbox
              id="risk-ack"
              checked={state.riskAcknowledged}
              onChange={(v) => update({ riskAcknowledged: v })}
              label="I understand this endpoint will accept unsigned requests."
            />
          </div>
          {riskError ? <FieldError>{riskError}</FieldError> : null}
        </div>
      ) : null}
    </div>
  );
}
