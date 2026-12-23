"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const REDUCE_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduceMotion(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia(REDUCE_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function readReduceMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCE_MOTION_QUERY).matches;
}

function readReduceMotionServer(): boolean {
  return false;
}

/** Tracks `prefers-reduced-motion` without ever disagreeing with what the server rendered. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduceMotion, readReduceMotion, readReduceMotionServer);
}

function subscribeHydrated() {
  return () => {};
}

/** Flips to true only once the client has taken over — nothing re-fires it after that. */
function useHydrated(): boolean {
  return useSyncExternalStore(subscribeHydrated, () => true, () => false);
}

/**
 * Wraps a section so it rises into place on scroll, but on the first paint — server-rendered,
 * no-JS, or a reduced-motion visitor — it is a plain `div` with no opacity trick baked in at all.
 * Only after hydration confirms motion is wanted does the animated variant take over.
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
  const hydrated = useHydrated();
  const reduceMotion = usePrefersReducedMotion();

  if (!hydrated || reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
      transition={{ duration: 0.45, delay: delay / 1000, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
