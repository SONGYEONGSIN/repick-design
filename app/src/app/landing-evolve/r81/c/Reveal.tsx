"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useCanAnimate } from "./useMotionSafe";

/**
 * Scroll-triggered entrance wrapper used below the hero (Product preview, Radar, Social proof,
 * Closing). Server and the first client paint always render the plain, fully-visible element --
 * no opacity:0 ever ships without JS -- and motion-reduce / prefers-reduced-motion visitors get
 * the finished state immediately instead of one stuck mid-fade. Transform + opacity only, so it
 * stays on the compositor thread. This is the page's "scroll trigger" interaction.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}) {
  const canAnimate = useCanAnimate();

  if (!canAnimate) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const MotionTag = as === "li" ? motion.li : motion.div;

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </MotionTag>
  );
}
