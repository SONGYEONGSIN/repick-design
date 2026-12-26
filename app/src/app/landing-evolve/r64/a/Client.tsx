"use client";

import { useState } from "react";
import type { CheckpointId } from "./data";
import { Hero } from "./Hero";
import { ValueSplit } from "./ValueSplit";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { Reveal } from "./Reveal";
import { BG, BORDER, FG } from "./tokens";

/**
 * Single source of truth for the page's one piece of state: which of the five checkpoints have
 * been tapped open. A plain `Set`, so toggling is order-independent by construction — there is
 * no "step index" to get out of sequence. Handed down to the Hero (for its one live card), the
 * checklist + meter, the four-card product preview, and the closing CTA, so every number on the
 * page is computed from this exact same set.
 */
export default function Client() {
  const [revealed, setRevealed] = useState<ReadonlySet<CheckpointId>>(() => new Set<CheckpointId>());

  function toggle(id: CheckpointId) {
    setRevealed((prev) => {
      const next = new Set<CheckpointId>(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <main className="min-h-dvh" style={{ backgroundColor: BG, color: FG }}>
      <Hero revealed={revealed} />

      <div style={{ borderTop: `1px solid ${BORDER}` }}>
        <Reveal>
          <ValueSplit revealed={revealed} onToggle={toggle} />
        </Reveal>
      </div>

      <div style={{ borderTop: `1px solid ${BORDER}` }}>
        <Reveal>
          <ProductPreview revealed={revealed} />
        </Reveal>
      </div>

      <div style={{ borderTop: `1px solid ${BORDER}` }}>
        <Reveal>
          <SocialProof />
        </Reveal>
      </div>

      <div style={{ borderTop: `1px solid ${BORDER}` }}>
        <Reveal>
          <ClosingCta revealed={revealed} />
        </Reveal>
      </div>
    </main>
  );
}
