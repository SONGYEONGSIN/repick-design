"use client";

import type { ReactNode } from "react";
import { useReducedMotion, motion, type HTMLMotionProps } from "framer-motion";

/**
 * Scroll-triggered rise-and-fade used by the preview and social-proof sections. When the viewer
 * has asked for reduced motion we skip the transform entirely rather than animating to it, so
 * nothing is ever left sitting at opacity:0 if the `whileInView` trigger is slow to fire or never
 * fires (e.g. a reduced-motion user who also has JS timing quirks).
 */
export default function Reveal({
  children,
  delay = 0,
  className,
  ...rest
}: Omit<HTMLMotionProps<"div">, "children"> & { children?: ReactNode; delay?: number }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
