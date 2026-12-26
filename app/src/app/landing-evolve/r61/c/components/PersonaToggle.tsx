"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Persona } from "../copy";
import { PERSONAS } from "../copy";

/**
 * The device. One control, two states, read by every section through the
 * `persona` prop lifted in page.tsx — this component never owns the value,
 * it only reports clicks via `onChange`. Rendering it twice on the page
 * (Hero + Value split) is safe precisely because both instances are wired
 * to that one piece of state, not to a local copy of it.
 */
export function PersonaToggle({
  persona,
  onChange,
  size = "md",
}: {
  persona: Persona;
  onChange: (next: Persona) => void;
  size?: "md" | "sm";
}) {
  const reduceMotion = useReducedMotion();
  const isSelling = persona === "selling";
  const otherLabel = isSelling ? "Buying" : "Selling";
  const activeLabel = isSelling ? "Selling" : "Buying";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isSelling}
      aria-label={`Persona view: currently ${activeLabel}. Activate to switch to ${otherLabel}.`}
      onClick={() => onChange(isSelling ? "buying" : "selling")}
      className={[
        "relative inline-flex items-center rounded-full border border-zinc-300 bg-zinc-100 p-1",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700",
        size === "sm" ? "h-9 text-[13px]" : "h-11 text-sm",
      ].join(" ")}
    >
      <motion.span
        aria-hidden="true"
        layout
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
        className={[
          "absolute rounded-full bg-amber-600",
          size === "sm" ? "h-7 top-1 bottom-1" : "h-9 top-1 bottom-1",
        ].join(" ")}
        style={{
          left: isSelling ? "50%" : "2px",
          right: isSelling ? "2px" : "50%",
        }}
      />
      {PERSONAS.map((p) => {
        const active = p.id === persona;
        return (
          <span
            key={p.id}
            className={[
              "relative z-10 flex-1 rounded-full px-4 text-center font-semibold transition-colors duration-150",
              size === "sm" ? "py-1" : "py-1.5",
              // Inactive label sits directly on the zinc-100 track (a muted
              // surface), which needs >= zinc-600 to clear the contrast floor —
              // zinc-500 would only be safe on a white/zinc-50-or-below surface.
              active ? "text-zinc-900" : "text-zinc-600",
            ].join(" ")}
          >
            {p.label}
          </span>
        );
      })}
    </button>
  );
}
