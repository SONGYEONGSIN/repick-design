"use client";

import { useSyncExternalStore } from "react";

function noopSubscribe() {
  return () => {};
}

/**
 * Resolves `true` only once this component has hydrated on the client. Used to gate
 * entrance animation so the server-rendered HTML never ships a literal unresolved
 * `opacity: 0` — the pre-hydration paint always gets the fully-visible branch.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Live-subscribed reduced-motion preference, hydration-safe via useSyncExternalStore. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}
