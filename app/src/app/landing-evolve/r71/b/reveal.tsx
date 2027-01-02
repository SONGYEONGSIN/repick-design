"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}

// Fires an entrance the first time a block scrolls into view — this is the page's "scroll trigger
// elsewhere on the page" interaction, separate from the swipe deck itself. When the visitor (or
// their OS) has asked for reduced motion, this skips the motion wrapper entirely and returns a
// plain tag with no opacity styling at all, so there's never an element parked at opacity 0
// waiting on a `whileInView` transition that a reduced-motion session won't play.
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = as === "li" ? motion.li : motion.div;

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </MotionTag>
  );
}
