"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useMounted, usePrefersReducedMotion } from "./hooks";

/**
 * Scroll-triggered reveal wrapper. `initial={false}` (the safe framer-motion idiom) is
 * used whenever animation should not run — during SSR, before hydration, or when the
 * visitor prefers reduced motion — so the element always renders fully visible instead
 * of getting stuck at `opacity: 0`.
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
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const animate = mounted && !reduced;

  return (
    <motion.div
      className={className}
      initial={animate ? { opacity: 0, y: 18 } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
