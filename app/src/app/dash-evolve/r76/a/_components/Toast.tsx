"use client";

import { CheckCircle2 } from "lucide-react";

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[70] -translate-x-1/2"
    >
      <div className="motion-safe:animate-[rise_200ms_ease-out] flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
        {message}
      </div>
    </div>
  );
}
