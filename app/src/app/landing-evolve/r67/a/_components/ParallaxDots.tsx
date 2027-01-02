"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * A faint dot-grid texture that drifts at a different rate than the page scroll — the brief's
 * "subtle parallax background layer." It only ever moves on `transform` (translateY via
 * `useTransform` on `scrollYProgress`), is `aria-hidden` and `pointer-events-none`, and collapses
 * to a static, fully-visible layer under `prefers-reduced-motion` or before hydration (the
 * un-animated starting position is the same faint, legible-contrast texture either way).
 */
export function ParallaxDots() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-40, 40]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={{
          y,
          backgroundImage: "radial-gradient(circle, #E11D48 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
        className="absolute -inset-y-16 inset-x-0 opacity-[0.06]"
      />
    </div>
  );
}
