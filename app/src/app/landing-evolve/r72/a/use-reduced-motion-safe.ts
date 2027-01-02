"use client";

import { useSyncExternalStore } from "react";

// Framer Motion's own useReducedMotion() resolves the media query synchronously on the
// client's first render (even though it returns null on the server), so a user whose OS
// prefers reduced motion gets a different first client render than the server produced —
// a real hydration mismatch. useSyncExternalStore's getServerSnapshot always returns the
// same `false` the server rendered, and the client snapshot subscribes to the live media
// query without ever calling setState inside an effect body.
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
