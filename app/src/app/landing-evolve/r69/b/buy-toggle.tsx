"use client";

import { motion } from "framer-motion";
import { FOCUS_RING } from "./tokens";

interface BuyToggleProps {
  isResale: boolean;
  onChange: (next: boolean) => void;
}

// The input axis for this whole page: a binary two-state switch, not a slider or multi-select.
// Both states carry their own visible text label (never color alone), and the active label is both
// a different color AND a different font weight, so the state reads without color vision.
export function BuyToggle({ isResale, onChange }: BuyToggleProps) {
  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Price comparison">
      <span
        className={`text-sm transition-colors ${
          isResale ? "font-normal text-zinc-600" : "font-extrabold text-[#0E1412]"
        }`}
      >
        Buy new
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={isResale}
        aria-label="Switch between new retail pricing and repick verified resale pricing"
        onClick={() => onChange(!isResale)}
        className={`relative h-8 w-[52px] shrink-0 rounded-full border transition-colors ${FOCUS_RING} ${
          isResale ? "border-[#0C7C72] bg-[#0C7C72]" : "border-zinc-300 bg-zinc-200"
        }`}
      >
        <motion.span
          aria-hidden="true"
          className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm"
          animate={{ x: isResale ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </button>

      <span
        className={`text-sm transition-colors ${
          isResale ? "font-extrabold text-[#0C7C72]" : "font-normal text-zinc-600"
        }`}
      >
        Buy it here
      </span>
    </div>
  );
}
