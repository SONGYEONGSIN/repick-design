"use client";

import { useCallback, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { FILTER_KEYS, type FilterKey } from "./venn-geometry";
import { ACCENT, BG, FOCUS_RING_ON_ACCENT, INK, ON_ACCENT_INK } from "./tokens";

const DEFAULT_ACTIVE: Record<FilterKey, boolean> = FILTER_KEYS.reduce(
  (acc, key) => ({ ...acc, [key]: true }),
  {} as Record<FilterKey, boolean>
);

const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold";

export function Client() {
  // Single source of truth for the whole page's device: which of the three quality checks are
  // currently active. The hero's compact toggle row and the value section's full toggle row both
  // write into and read from this exact same object, and the closing CTA's echoed sentence and
  // the product-preview spotlight card in the hero all re-derive from it on every render.
  const [active, setActive] = useState<Record<FilterKey, boolean>>(DEFAULT_ACTIVE);

  const onToggle = useCallback((key: FilterKey) => {
    setActive((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <div className="min-h-dvh" style={{ backgroundColor: BG, color: INK }}>
      <a
        href="#main-content"
        className={`${SKIP_LINK} ${FOCUS_RING_ON_ACCENT}`}
        style={{ backgroundColor: ACCENT, color: ON_ACCENT_INK }}
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <Hero active={active} onToggle={onToggle} />
        <ProductPreview />
        <ValueSection active={active} onToggle={onToggle} />
        <SocialProof />
        <ClosingCTA active={active} />
      </main>
    </div>
  );
}
