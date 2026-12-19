"use client";

import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueProps } from "./ValueProps";
import { SocialProof } from "./SocialProof";
import { COLOR } from "./theme";
import { computeInvoice, DEFAULT_QUANTITIES, type AddonKey, type BodyKey, type Quantities } from "./data";

export default function LandingShell() {
  const [bodyKey, setBodyKey] = useState<BodyKey>("xt4");
  const [quantities, setQuantities] = useState<Quantities>(DEFAULT_QUANTITIES);

  // The ONE call site for the shared derivation. Every price, discount %, and savings figure
  // shown anywhere on the page — the hero receipt, the hero savings bar, and the closing CTA —
  // flows down from this single `invoice` object as a prop. Nothing downstream recomputes a
  // number a different way or hardcodes a look-alike literal.
  const invoice = useMemo(() => computeInvoice(bodyKey, quantities), [bodyKey, quantities]);

  function setQty(key: AddonKey, qty: number) {
    setQuantities((prev) => ({ ...prev, [key]: qty }));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: COLOR.bg, color: COLOR.ink }} className="min-h-screen">
        <a
          href="#bundle-builder"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:outline focus:outline-2 focus:outline-offset-2"
          style={{ backgroundColor: COLOR.accent, color: COLOR.inkOnAccent, fontWeight: 600, outlineColor: COLOR.accentText }}
        >
          Skip to the bundle builder
        </a>

        <main>
          <Hero
            bodyKey={bodyKey}
            quantities={quantities}
            invoice={invoice}
            onBodyChange={setBodyKey}
            onQtyChange={setQty}
          />
          <ProductPreview />
          <ValueProps />
          <SocialProof />
          <ClosingCTA invoice={invoice} />
        </main>
      </div>
    </MotionConfig>
  );
}
