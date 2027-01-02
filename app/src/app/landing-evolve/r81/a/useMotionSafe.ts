"use client";

import { useSyncExternalStore } from "react";

// Mount-gate: server snapshot is false, so SSR always ships fully visible content. The subscribe
// function is a genuine no-op — nothing changes after the initial client render settles — which is
// the supported way to flip a boolean once after hydration without an effect that sets state.
function subscribeNoop() {
  return () => {};
}
function getMountedSnapshot() {
  return true;
}
function getMountedServerSnapshot() {
  return false;
}

export function useMounted(): boolean {
  return useSyncExternalStore(subscribeNoop, getMountedSnapshot, getMountedServerSnapshot);
}

// Real subscription: prefers-reduced-motion can change live, so this one actually listens.
function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getReducedMotionServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

/** True only once it is safe to hand a motion.* node its hidden `initial` state: mounted on the
 * client AND the visitor has not asked for reduced motion. Until then every caller must render the
 * plain, fully-visible markup — so no entry animation can ever ship (or strand) content at
 * opacity:0 for a no-JS or slow-hydration visitor. `useReducedMotion()` alone is NOT sufficient:
 * it reads false during SSR regardless of the real preference. */
export function useCanAnimate(): boolean {
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  return mounted && !reduced;
}
