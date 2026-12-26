"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-triggered reveal used for every section below the hero. Respects
 * prefers-reduced-motion by collapsing the animated range to a no-op (initial ===
 * animate) instead of skipping the animation prop entirely — that keeps content
 * visible on first paint with no JS, and never leaves it parked at opacity:0 for a
 * reduced-motion viewer whose JS *does* run. Only transform/opacity are animated.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  const hidden = reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 };
  const shown = { opacity: 1, y: 0 };

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}
