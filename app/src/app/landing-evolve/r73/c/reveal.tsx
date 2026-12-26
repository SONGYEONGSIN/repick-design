"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "./use-reduced-motion";

// Scroll-triggered entrance for below-the-fold sections. When motion is reduced we skip the
// motion.div branch entirely rather than rendering it with a disabled animation — that way there
// is no risk of a viewer ever getting stuck looking at the initial opacity:0 frame, which the
// gate treats as its own defect independent of whether an animation technically "ran".
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={`fm-reveal ${className ?? ""}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
