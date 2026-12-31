"use client";

import { useSyncExternalStore } from "react";

/** SSR-safe media query match via useSyncExternalStore, so the subscription
 * to the external `matchMedia` API never routes through a setState-in-effect
 * (which can trigger an extra cascading render). Snapshot is `false` on the
 * server and matches no mismatch on first client paint. */
export function useMediaQuery(query: string): boolean {
  const subscribe = (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
  const getSnapshot = () => window.matchMedia(query).matches;
  const getServerSnapshot = () => false;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
