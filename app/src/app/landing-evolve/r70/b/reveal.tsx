"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}

// Scroll-triggered entrance. When the OS/browser reports reduced motion, this renders a plain
// element with no `initial`/opacity styling at all — not an `opacity: 0` motion node waiting on a
// transition that never fires, which is the stuck-entrance failure mode the brief calls out.
// `as="li"` exists so this can wrap a list item without putting a <div> between a <ul> and its
// <li> children, which would otherwise be invalid markup wherever Reveal sits inside a list.
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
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
