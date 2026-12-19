"use client";

import { useSyncExternalStore } from "react";

// framer-motion's own useReducedMotion() reads the media query during the client's first render
// and returns null on the server, which is two different answers for the same paint — a real
// hydration mismatch, not a cosmetic one. useSyncExternalStore pins the server/first-client
// snapshot to the same value (false) and only diverges after mount, inside a subscription rather
// than a setState-in-effect, so there's nothing for React to flag.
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

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
