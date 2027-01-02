"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  // Nothing ever changes after mount, so there is nothing to notify.
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

/**
 * True only after the client has hydrated. Every entrance animation on this page gates on
 * `mounted && !prefersReducedMotion` rather than `prefersReducedMotion` alone:
 * `useReducedMotion()` itself can only report a real value once mounted, so gating on it alone
 * would still let server-rendered / no-JS output start from an `opacity: 0` resting state. With
 * this gate, the server/no-JS render and the reduced-motion render both skip straight to the
 * finished, fully-visible state.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
