"use client";

import { ArrowLeft, Building2 } from "lucide-react";
import { FOCUS_RING } from "./ui";

export function StubPanel({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-white px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
        <Building2 className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-zinc-900">{label} — coming soon</h2>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500">
        This section of Tern isn&apos;t wired up in this preview. The escalation feed is the complete
        experience.
      </p>
      <button
        type="button"
        onClick={onBack}
        className={`mt-5 flex h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 ${FOCUS_RING}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to feed
      </button>
    </div>
  );
}
