"use client";

import { useState } from "react";
import type { Persona } from "./copy";
import { Hero } from "./components/Hero";
import { ProductPreview } from "./components/ProductPreview";
import { ValueSplit } from "./components/ValueSplit";
import { SocialProof } from "./components/SocialProof";
import { ClosingCta } from "./components/ClosingCta";

/**
 * repick — one persona toggle, propagated to all 5 required regions.
 *
 * `persona` is the ONLY state this feature owns. It is created once, here,
 * and handed down as a plain prop + setter — every section below (Hero,
 * ProductPreview, ValueSplit, SocialProof, ClosingCta) re-derives its own
 * copy, badges, numbers and testimonial set from this single value via the
 * lookup tables in `copy.ts`. Nothing downstream keeps its own `useState`
 * for "which persona is active," so the five regions cannot drift out of
 * sync with each other — flip the switch once, everything above and below
 * the fold updates from the same source.
 */
export default function Page() {
  const [persona, setPersona] = useState<Persona>("buying");

  return (
    <main className="min-h-screen bg-white">
      <Hero persona={persona} onChange={setPersona} />
      <ProductPreview persona={persona} />
      <ValueSplit persona={persona} onChange={setPersona} />
      <SocialProof persona={persona} />
      <ClosingCta persona={persona} />
    </main>
  );
}
