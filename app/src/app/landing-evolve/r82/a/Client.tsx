"use client";

import { useCallback, useState } from "react";
import { Header, SkipLink } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { NOW_INDEX } from "./data";
import { clampIndex } from "./model";

/**
 * The single piece of state this whole route shares: the scrub position on the Hero's price
 * timeline. It starts at `NOW_INDEX` (today) so the Hero's proof is visible by default, not
 * gated behind a drag, and it is threaded down to the Value section and the Closing CTA so the
 * same real position keeps driving their derived numbers all the way to the bottom of the page.
 */
export function Client() {
  const [index, setIndex] = useState(NOW_INDEX);
  const handleScrub = useCallback((next: number) => setIndex(clampIndex(next)), []);

  return (
    <>
      <SkipLink />
      <Header />
      <main id="main-content">
        <Hero index={index} onChange={handleScrub} />
        <ProductPreview />
        <ValueSection heroIndex={index} />
        <SocialProof />
        <ClosingCTA heroIndex={index} />
      </main>
    </>
  );
}
