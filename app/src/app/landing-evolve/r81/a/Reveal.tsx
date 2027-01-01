"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useCanAnimate } from "./useMotionSafe";

/**
 * Scroll-triggered reveal wrapper used by every section below the hero. Server and first client
 * paint always render the plain, fully-visible div — no opacity:0 ever ships without JS. Only
 * once mounted AND motion is allowed does it upgrade to the animated version, so there is never a
 * stuck-invisible state. Transform/opacity only, fixed deterministic offsets (no randomness).
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const canAnimate = useCanAnimate();

  if (!canAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
