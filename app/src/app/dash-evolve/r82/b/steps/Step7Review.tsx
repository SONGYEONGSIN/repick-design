"use client";

import { CheckCircle2, Send } from "lucide-react";
import { PrimaryButton } from "../ui";
import { destinationSummary, eventsSummary, filterSummary, transformSummary } from "../preview";
import type { WizardState } from "../types";

const TEST_LATENCY_MS = 182;

export function Step7Review({ state, update }: { state: WizardState; update: (patch: Partial<WizardState>) => void }) {
  const authLabel = state.authMode === "hmac" ? "HMAC signature" : state.authMode === "bearer" ? "Bearer token" : "None (unsigned)";

  const rows: Array<{ label: string; value: string }> = [
    { label: "Trigger events", value: eventsSummary(state) },
    { label: "Destination", value: state.url.trim() || "Not set" },
    { label: "Method & content type", value: `${state.method} · ${state.contentType === "application/json" ? "JSON" : "Form-encoded"}` },
    { label: "Authentication", value: authLabel },
    { label: "Payload shape", value: transformSummary(state) },
    { label: "Retry policy", value: `${state.maxAttempts} attempts · ${state.backoff} backoff · ${state.timeoutSeconds}s timeout` },
    { label: "Delivery filter", value: filterSummary(state) },
  ];

  return (
    <div className="space-y-5">
      <dl className="divide-y divide-white/5 rounded-lg border border-white/10">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 px-3.5 py-2.5">
            <dt className="shrink-0 text-[12.5px] text-zinc-400">{row.label}</dt>
            <dd className="min-w-0 truncate text-right text-[12.5px] font-medium text-zinc-100">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
        <p className="mb-3 text-[12.5px] text-zinc-300">
          Send one real test event to <span className="text-zinc-100">{destinationSummary(state)}</span> before you can continue.
        </p>
        <PrimaryButton onClick={() => update({ testSent: true })} disabled={state.testSent}>
          <Send aria-hidden="true" className="size-3.5" />
          {state.testSent ? "Test event sent" : "Send test event"}
        </PrimaryButton>

        {state.testSent ? (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-400/10 px-3 py-2.5 text-[12.5px] text-emerald-200">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            <span>
              200 OK · <span className="tabular-nums">{TEST_LATENCY_MS}ms</span> round trip
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
