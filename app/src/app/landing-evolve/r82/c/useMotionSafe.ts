"use client";

import { useSyncExternalStore } from "react";

// Mount-gate: the server snapshot is false, so SSR always ships fully visible content. Subscribe
// is a genuine no-op (nothing changes again after the initial client render settles), which is
// the supported way to flip a boolean once after hydration without `useEffect(() => setState(...))`
// tripping the `react-hooks/set-state-in-effect` rule.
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

/** True only once it is safe to hand a motion.* its hidden `initial` state: mounted on the
 * client AND the visitor has not asked for reduced motion. Until then every caller renders the
 * plain, fully-visible markup -- this is what keeps no-JS / slow-hydration / reduced-motion
 * visitors from ever seeing a permanent `opacity:0`. */
export function useCanAnimate(): boolean {
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  return mounted && !reduced;
}
