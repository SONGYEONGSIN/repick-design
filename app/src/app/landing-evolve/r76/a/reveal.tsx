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

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduceMotion, readReduceMotion, () => false);
}

function subscribeMounted() {
  return () => {};
}

/** Flips to true the instant React has hydrated on the client, and stays true forever after. */
function useMounted(): boolean {
  return useSyncExternalStore(subscribeMounted, () => true, () => false);
}

/**
 * Below-the-fold fade-in. Until the client has actually mounted — which covers the full
 * server-rendered markup a no-JS visitor would see — this renders a bare div with no `initial`
 * prop at all, so the real HTML never contains a literal opacity:0. Reduced-motion visitors get
 * the same plain div permanently, not just a zero-duration transition.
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
