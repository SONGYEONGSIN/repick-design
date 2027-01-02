import { PAYLOAD_FIELDS } from "./data";
import { formatCurrency } from "./format";
import type { WizardState } from "./types";

const SAMPLE_VALUES: Record<string, unknown> = {
  id: "evt_3f9ac1d2",
  amount: 4800,
  currency: "usd",
  customer: "cus_8841x",
  status: "succeeded",
  created_at: "2026-12-24T09:14:02Z",
  metadata: { order_id: "ORD-10432" },
};

export function fieldsForTemplate(s: WizardState): string[] {
  if (s.payloadTemplate === "minimal") return ["id", "status"];
  if (s.payloadTemplate === "custom") return PAYLOAD_FIELDS.map((f) => f.id).filter((id) => s.customFields.includes(id));
  return PAYLOAD_FIELDS.map((f) => f.id);
}

export function buildSamplePayload(s: WizardState): string {
  const event = s.events[0] ?? "payment.succeeded";
  const fields = fieldsForTemplate(s);
  const data: Record<string, unknown> = {};
  for (const f of fields) data[f] = SAMPLE_VALUES[f];
  const envelope = {
    event,
    livemode: false,
    delivered_to: s.url.trim() || "https://your-endpoint.example/hook",
    data,
  };
  return JSON.stringify(envelope, null, 2);
}

export function eventsSummary(s: WizardState): string {
  if (s.events.length === 0) return "No events selected";
  if (s.events.length === 1) return s.events[0];
  return `${s.events[0]} +${s.events.length - 1} more`;
}

export function filterSummary(s: WizardState): string {
  if (s.filterCondition === "none") return "No filter — deliver every match";
  if (s.filterCondition === "amount_gt") {
    const n = Number(s.filterAmount);
    return `Amount > ${s.filterAmount.trim() && !Number.isNaN(n) ? formatCurrency(n) : "—"}`;
  }
  return `Status equals "${s.filterStatus}"`;
}

export function transformSummary(s: WizardState): string {
  if (s.payloadTemplate === "full") return "Full payload — all fields";
  if (s.payloadTemplate === "minimal") return "Minimal — id + status only";
  return `Custom — ${s.customFields.length} field${s.customFields.length === 1 ? "" : "s"}`;
}

export function destinationSummary(s: WizardState): string {
  const auth = s.authMode === "hmac" ? "HMAC signed" : s.authMode === "bearer" ? "Bearer token" : "Unsigned";
  let host = "No destination set";
  if (s.url.trim()) {
    try {
      host = new URL(s.url.trim()).hostname;
    } catch {
      host = s.url.trim();
    }
  }
  return `${host} · ${auth}`;
}
