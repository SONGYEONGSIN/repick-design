"use client";

import { useCallback, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { DEFAULT_STATE, type CategoryId, type InspectionState, type WearId } from "./data";

export function Client() {
  const [state, setState] = useState<InspectionState>(DEFAULT_STATE);

  // Single source of truth for the whole page: whichever control fires —
  // the hero's compact row or the memo's full row — writes into this one
  // object, so every section (hero card, memo, closing CTA) re-derives from
  // the exact same three values on every render.
  const onChange = useCallback((id: string, wear: WearId) => {
    setState((prev) => ({ ...prev, [id as CategoryId]: wear }));
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero state={state} onChange={onChange} />
        <ProductPreview />
        <ValueSection state={state} onChange={onChange} />
        <SocialProof />
        <ClosingCTA state={state} />
      </main>
    </>
  );
}
