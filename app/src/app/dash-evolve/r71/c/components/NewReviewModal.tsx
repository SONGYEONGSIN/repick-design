"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { TIER_ORDER, type Tier } from "../lib/data";

export default function NewReviewModal({
  open,
  onClose,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitted: (vendor: string, tier: Tier) => void;
}) {
  const [vendor, setVendor] = useState("");
  const [tier, setTier] = useState<Tier>("Medium");
  const inputRef = useRef<HTMLInputElement>(null);

  // "Adjust state when a prop changes" pattern: a plain conditional set-state during render
  // (not inside an effect), so opening the dialog resets its form without tripping
  // react-hooks/set-state-in-effect.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setVendor("");
      setTier("Medium");
    }
  }

  // Focusing the input is a DOM side effect (not a state update), so it stays in an effect.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" role="presentation">
      <button type="button" aria-label="Close dialog" onClick={onClose} className="fixed inset-0 bg-zinc-950/70" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-review-title"
        className="relative w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="new-review-title" className="text-[14px] font-semibold text-zinc-100">
            Start a vendor review
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex size-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form
          className="mt-4 space-y-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitted(vendor.trim() || "New vendor", tier);
          }}
        >
          <div>
            <label htmlFor="nr-vendor" className="block text-[11.5px] font-medium text-zinc-400">
              Vendor name
            </label>
            <input
              id="nr-vendor"
              ref={inputRef}
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="e.g. Brightline Payments"
              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
            />
          </div>

          <div>
            <span className="block text-[11.5px] font-medium text-zinc-400">Risk tier</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Risk tier">
              {TIER_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tier === t}
                  onClick={() => setTier(t)}
                  className={[
                    "rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors motion-reduce:transition-none",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                    tier === t
                      ? "bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-500/40"
                      : "bg-zinc-950 text-zinc-400 ring-1 ring-inset ring-zinc-700 hover:text-zinc-200",
                  ].join(" ")}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300 focus-visible:outline-offset-2"
            >
              Create review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
