"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { buildAggregate, LISTINGS } from "./data";
import { ACCENT, BG, BORDER, FOCUS_RING, MUTED, PROSE_FOOTER } from "./tokens";

export function Client() {
  // The one piece of state the whole page reads: the Set of listing ids a visitor has revealed
  // so far. It only ever grows (revealing is one-way; re-clicking an already-revealed card is a
  // no-op), and nothing else tracks "how many" separately — every number on the page is derived
  // from this Set, live, via buildAggregate below.
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<string>>(() => new Set<string>());

  const revealCard = useCallback((id: string) => {
    setRevealedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const aggregate = useMemo(() => buildAggregate(revealedIds), [revealedIds]);

  return (
    <div id="top" className="min-h-screen" style={{ backgroundColor: BG, color: "#FFFFFF" }}>
      <a
        href="#main-content"
        className={`sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white ${FOCUS_RING}`}
        style={{ backgroundColor: ACCENT }}
      >
        Skip to main content
      </a>

      <Header />
      <main id="main-content">
        <Hero listings={LISTINGS} revealedIds={revealedIds} onReveal={revealCard} aggregate={aggregate} />
        <ValueSection aggregate={aggregate} />
        <SocialProof />
        <ClosingCta aggregate={aggregate} />
      </main>

      <footer className="px-6 py-10 sm:px-10 lg:px-16" style={{ borderTop: `1px solid ${BORDER}` }}>
        <p className={`${PROSE_FOOTER} text-xs font-normal leading-[1.6]`} style={{ color: MUTED }}>
          The six listings above use generated stand-in artwork, not photographs, so this page has
          no dependency on a remote image host — the grade, authentication note, and payout on
          each card are real fixed data, not placeholders.
        </p>
      </footer>
    </div>
  );
}
