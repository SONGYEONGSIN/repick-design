"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { CATEGORY_LABEL, type Category, type Severity } from "./data";
import { FOCUS_RING } from "./ui";

export interface NewEscalationInput {
  customerName: string;
  category: Category;
  severity: Severity;
  title: string;
  summary: string;
}

interface NewEscalationPanelProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewEscalationInput) => void;
}

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABEL) as Category[];
const SEVERITY_OPTIONS: Severity[] = ["critical", "high", "medium", "low"];

export function NewEscalationPanel({ open, onClose, onCreate }: NewEscalationPanelProps) {
  const [customerName, setCustomerName] = useState("");
  const [category, setCategory] = useState<Category>("support_escalation");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");

  if (!open) return null;

  function reset() {
    setCustomerName("");
    setCategory("support_escalation");
    setSeverity("medium");
    setTitle("");
    setSummary("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !title.trim()) return;
    onCreate({
      customerName: customerName.trim(),
      category,
      severity,
      title: title.trim(),
      summary: summary.trim() || "Manually logged escalation — no further detail provided yet.",
    });
    reset();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end" role="presentation">
      <div className="fixed inset-0 bg-zinc-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Log a new escalation"
        className="relative z-10 flex h-full w-full max-w-md min-w-0 flex-col overflow-y-auto border-l border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-900">Log a new escalation</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 px-5 py-5">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-700">Customer name</span>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Priya Desai"
              className={`h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-zinc-700">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className={`h-10 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-900 ${FOCUS_RING}`}
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-zinc-700">Severity</span>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className={`h-10 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm capitalize text-zinc-900 ${FOCUS_RING}`}
              >
                {SEVERITY_OPTIONS.map((s) => (
                  <option key={s} value={s} className="capitalize">
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-700">Short title</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Customer disputes duplicate charge"
              className={`h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
            />
          </label>

          <label className="block flex-1">
            <span className="mb-1 block text-xs font-medium text-zinc-700">Details</span>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={5}
              placeholder="What happened, and what's been checked so far…"
              className={`w-full resize-none rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
            />
          </label>

          <div className="mt-auto flex items-center justify-end gap-2 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex h-10 items-center rounded-lg px-4 text-sm font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 ${FOCUS_RING}`}
            >
              Create escalation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
