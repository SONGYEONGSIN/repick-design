"use client";

import { useSyncExternalStore } from "react";

// Framer Motion's own useReducedMotion() resolves the media query on the client's first render
// but always reports `null`/false during SSR, so a visitor with the OS preference on gets a
// different first client paint than what the server sent — a real hydration mismatch, and on a
// slow connection a visible flash of the pre-reveal state. useSyncExternalStore's server snapshot
// is pinned to `false` (matching what the server rendered) and the subscription only touches the
// live media query after mount, never inside an effect's setState.
function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
