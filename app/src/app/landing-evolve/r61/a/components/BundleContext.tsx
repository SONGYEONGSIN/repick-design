"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  type AddonId,
  type BundleBreakdown,
  type Toggles,
  DEFAULT_TOGGLES,
  computeBundleTotal,
} from "../lib/bundle";

interface BundleContextValue {
  toggles: Toggles;
  breakdown: BundleBreakdown;
  toggle: (id: AddonId) => void;
}

const BundleContext = createContext<BundleContextValue | null>(null);

export function BundleProvider({ children }: { children: React.ReactNode }) {
  const [toggles, setToggles] = useState<Toggles>(DEFAULT_TOGGLES);

  const toggle = useCallback((id: AddonId) => {
    setToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const breakdown = useMemo(() => computeBundleTotal(toggles), [toggles]);

  const value = useMemo(
    () => ({ toggles, breakdown, toggle }),
    [toggles, breakdown, toggle],
  );

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}

/**
 * Every reader of bundle state — the Hero's compact device, the Value section's full device, and
 * the closing CTA's recap line — calls this same hook, so there is exactly one `computeBundleTotal`
 * result per render and nothing can drift from it.
 */
export function useBundle() {
  const ctx = useContext(BundleContext);
  if (!ctx) {
    throw new Error("useBundle must be used within a BundleProvider");
  }
  return ctx;
}
