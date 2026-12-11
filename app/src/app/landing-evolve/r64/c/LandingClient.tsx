"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ValueSplit } from "./ValueSplit";
import { BG, SKIP_LINK } from "./ui";
import { BID_EVENTS, DEFAULT_EVENT_INDEX, eventAt, eventSentence } from "./data";

/**
 * One state, lifted here, shared by every section that touches the auction replay: the Hero's
 * compact scrub, the Value section's full scrub, and the closing CTA's quoted price/bidder count
 * all read this same `eventIndex`. Dragging either scrub control moves both, and the closing
 * section always reflects wherever the visitor actually left it -- never a number independent of
 * what they did on the page.
 */
export default function LandingClient() {
  const [eventIndex, setEventIndex] = useState<number>(DEFAULT_EVENT_INDEX);

  function handleScrub(next: number) {
    const clamped = Math.max(0, Math.min(BID_EVENTS.length - 1, Math.round(next)));
    setEventIndex(clamped);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: BG }} className="min-h-screen text-zinc-50">
        <a href="#value" className={SKIP_LINK}>
          Skip to the auction replay
        </a>

        {/* One shared live region for both scrub instances (Hero's compact copy and the Value
            section's full copy): whichever one a visitor drags, this announces the resulting
            event once, rather than firing twice from two separate per-control regions. */}
        <p aria-live="polite" className="sr-only">
          {eventSentence(eventAt(eventIndex))}
        </p>

        <main>
          <Hero eventIndex={eventIndex} onScrub={handleScrub} />
          <ProductPreview />
          <ValueSplit eventIndex={eventIndex} onScrub={handleScrub} />
          <SocialProof />
          <ClosingCTA eventIndex={eventIndex} />
        </main>
      </div>
    </MotionConfig>
  );
}
