"use client";

import { useMemo, useState } from "react";
import { Hero } from "./Hero";
import { ValuePillars } from "./ValuePillars";
import { StatsQuote } from "./StatsQuote";
import { ClosingCta } from "./ClosingCta";
import { getConditionBlend } from "./conditionBlend";

/**
 * The slider's position is the single piece of state for this whole page.
 * `blend` is derived from it once, here, via the one shared pure function —
 * Hero and ClosingCta both receive the same object, so a slider move is
 * visible in both places without either one recomputing its own copy.
 * Default value (38) starts mid-blend ("Light Wear"), not at either named
 * extreme, so the interpolation is visibly already in effect on first paint.
 */
export default function Client() {
  const [value, setValue] = useState(38);
  const blend = useMemo(() => getConditionBlend(value), [value]);

  return (
    <main className="min-h-screen bg-white">
      <Hero value={value} onChange={setValue} blend={blend} />
      <ValuePillars />
      <StatsQuote />
      <ClosingCta blend={blend} />
    </main>
  );
}
