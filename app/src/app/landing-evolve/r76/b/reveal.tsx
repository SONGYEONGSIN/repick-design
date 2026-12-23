"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReducedMotionSafe } from "./use-reduced-motion-safe";

/**
 * Scroll-triggered fade-in for sections below the hero only. The hero itself never uses this —
 * its content is already in view on first paint, so a delayed-opacity entrance there would just
 * be a flash of invisible content, not a reveal. Below the fold it's safe: content starts fully
 * present for anyone without JS, and the pre-reveal offset only exists once hydration confirms
 * the real reduced-motion preference.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
