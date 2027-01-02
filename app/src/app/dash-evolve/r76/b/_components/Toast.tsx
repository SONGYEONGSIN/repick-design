"use client";

import { CheckCircle2 } from "lucide-react";

export function Toast({ message }: { message: string | null }) {
  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
    >
      {message ? (
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 px-4 py-2.5 text-sm font-normal text-zinc-100 shadow-xl shadow-black/40">
          <CheckCircle2 className="h-4 w-4 text-violet-400" aria-hidden="true" />
          {message}
        </div>
      ) : null}
    </div>
  );
}
