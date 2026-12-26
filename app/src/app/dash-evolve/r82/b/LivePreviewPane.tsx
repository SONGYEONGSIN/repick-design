"use client";

import { useState } from "react";
import { AlertCircle, Check, Circle, GitBranch, FileJson2 } from "lucide-react";
import { STEPS } from "./data";
import { Card, CardHeader, Tabs } from "./ui";
import { FlowDiagram, type FlowNode } from "./FlowDiagram";
import { DeliverySparkline } from "./DeliverySparkline";
import { destinationSummary, eventsSummary, filterSummary, transformSummary, buildSamplePayload } from "./preview";
import { validateStep } from "./validation";
import type { StepStatus, WizardState } from "./types";

export function LivePreviewPane({
  state,
  statusFor,
}: {
  state: WizardState;
  statusFor: (stepId: number) => StepStatus;
}) {
  const [view, setView] = useState<"flow" | "payload">("flow");

  const eventsValid = validateStep("events", state).valid;
  const filtersValid = validateStep("filters", state).valid;
  const payloadValid = validateStep("payload", state).valid;
  const destinationValid = validateStep("destination", state).valid && validateStep("auth", state).valid;

  const nodes: [FlowNode, FlowNode, FlowNode, FlowNode] = [
    { id: "event", title: "Trigger event", detail: eventsSummary(state), valid: eventsValid },
    { id: "filter", title: "Filter", detail: filterSummary(state), valid: filtersValid },
    { id: "transform", title: "Transform", detail: transformSummary(state), valid: payloadValid },
    { id: "destination", title: "Destination", detail: destinationSummary(state), valid: destinationValid },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card>
        <CardHeader
          title="Live preview"
          description="Updates as you configure each step."
        />
        <Tabs
          label="Preview view"
          value={view}
          onChange={setView}
          options={[
            { value: "flow", label: "Flow diagram" },
            { value: "payload", label: "Sample payload" },
          ]}
        />
        <div className="mt-4">
          {view === "flow" ? (
            <FlowDiagram nodes={nodes} />
          ) : (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
                <FileJson2 aria-hidden="true" className="size-3.5" />
                POST request body, example
              </div>
              <pre className="max-h-64 overflow-auto rounded-lg border border-white/10 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                {buildSamplePayload(state)}
              </pre>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader title="Validation summary" description="Every step must pass before you can activate." />
        <ul className="space-y-1">
          {STEPS.map((step) => {
            const status = statusFor(step.id);
            const result = validateStep(step.key, state);
            return (
              <li key={step.id} className="flex items-start gap-2.5 rounded-lg px-1.5 py-1.5">
                <ChecklistIcon status={status} />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[12.5px] font-medium ${
                      status === "error" ? "text-rose-300" : status === "complete" ? "text-zinc-100" : "text-zinc-400"
                    }`}
                  >
                    {step.title}
                  </p>
                  {status === "error" && result.errors[0] ? (
                    <p className="mt-0.5 flex items-start gap-1 text-[11.5px] text-rose-300">
                      <AlertCircle aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                      {result.errors[0]}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <CardHeader
          title="Workspace delivery benchmark"
          description="Median latency across every active endpoint."
          action={<GitBranch aria-hidden="true" className="size-4 text-zinc-500" />}
        />
        <DeliverySparkline />
      </Card>
    </div>
  );
}

function ChecklistIcon({ status }: { status: StepStatus }) {
  if (status === "complete") {
    return (
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
        <Check aria-hidden="true" className="size-2.5" />
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-rose-400/15 text-rose-300">
        <AlertCircle aria-hidden="true" className="size-2.5" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-500">
      <Circle aria-hidden="true" className="size-1.5" />
    </span>
  );
}
