"use client";

import { useSyncExternalStore } from "react";

// Mount-gate: the server snapshot is false, so SSR and the very first client paint always ship
// fully visible content (no element is ever stuck at opacity:0 because JS hasn't run yet).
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

// Real subscription: prefers-reduced-motion can change live while the page is open.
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

/**
 * True only once it is safe to hand a motion element a hidden `initial` state: mounted on the
 * client AND the visitor has not asked for reduced motion. Until then every caller renders the
 * plain, fully-visible markup — content is never left mid-transition.
 */
export function useCanAnimate(): boolean {
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  return mounted && !reduced;
}
