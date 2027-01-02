"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const REDUCE_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduceMotion(callback: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia(REDUCE_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function readReduceMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCE_MOTION_QUERY).matches;
}

/** Live-subscribed `prefers-reduced-motion`, safe to read during SSR (defaults to false there). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduceMotion, readReduceMotion, () => false);
}

function subscribeMounted() {
  // Nothing ever changes after mount, so there is nothing to notify.
  return () => {};
}

/** True only after the client has mounted — lets a component skip JS-only styling on first paint. */
function useMounted(): boolean {
  return useSyncExternalStore(subscribeMounted, () => true, () => false);
}

/**
 * Scroll-triggered fade/rise for sections below the hero. Before mount (so including the full
 * server-rendered markup) this returns a plain element with no `initial` prop at all — the page
 * never ships a literal `opacity:0` for a no-JS visitor. `prefers-reduced-motion` is checked
 * separately so a reduced-motion visitor also never sees the animated, hidden-start variant.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  /** Stagger offset in milliseconds (converted to seconds for framer-motion below). */
  delay?: number;
  className?: string;
}) {
  const mounted = useMounted();
  const reduceMotion = usePrefersReducedMotion();

  if (!mounted || reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
      transition={{ duration: 0.45, delay: delay / 1000, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
