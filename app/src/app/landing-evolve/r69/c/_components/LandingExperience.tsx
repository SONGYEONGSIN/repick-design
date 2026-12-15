"use client";

import { useMemo, useState } from "react";
import { AXES, type AxisId, BATCH_BASELINE, type GradeValue } from "../lib/data";
import {
  averageOf,
  deltaPctFromAverage,
  percentileFromAverage,
  priceFromAverage,
} from "../lib/pricing";
import Hero from "./Hero";
import ProductPreview from "./ProductPreview";
import ValueSection from "./ValueSection";
import ProofLedger from "./ProofLedger";
import ClosingCta from "./ClosingCta";
import Footer from "./Footer";

type GradeState = Partial<Record<AxisId, GradeValue>>;

// Single source of truth for the whole route: the derived price/percentile/delta are computed
// ONCE here with useMemo and threaded as props into Hero, ValueSection, and ClosingCta, so the
// three places that echo it can never show three different numbers.
export default function LandingExperience() {
  const [grades, setGrades] = useState<GradeState>({});
  const [activeIndex, setActiveIndex] = useState(0);

  const yourValues = useMemo((): Record<AxisId, number> => {
    const resolved = {} as Record<AxisId, number>;
    for (const axis of AXES) {
      resolved[axis.id] = grades[axis.id] ?? BATCH_BASELINE[axis.id];
    }
    return resolved;
  }, [grades]);

  const gradedCount = Object.keys(grades).length;
  const yourAverage = useMemo(() => averageOf(yourValues), [yourValues]);
  const estimatedPrice = useMemo(() => priceFromAverage(yourAverage), [yourAverage]);
  const percentile = useMemo(() => percentileFromAverage(yourAverage), [yourAverage]);
  const deltaPct = useMemo(() => deltaPctFromAverage(yourAverage), [yourAverage]);

  function handleSelect(axisId: AxisId, value: GradeValue) {
    setGrades((prev) => ({ ...prev, [axisId]: value }));
    const index = AXES.findIndex((axis) => axis.id === axisId);
    if (index >= 0 && index < AXES.length - 1) {
      setActiveIndex(index + 1);
    }
  }

  function handleActivate(index: number) {
    setActiveIndex(index);
  }

  return (
    <>
      <Hero
        grades={grades}
        activeIndex={activeIndex}
        onActivate={handleActivate}
        onSelect={handleSelect}
        yourValues={yourValues}
        baselineValues={BATCH_BASELINE}
        estimatedPrice={estimatedPrice}
        percentile={percentile}
        deltaPct={deltaPct}
        gradedCount={gradedCount}
      />
      <ProductPreview />
      <ValueSection
        estimatedPrice={estimatedPrice}
        percentile={percentile}
        deltaPct={deltaPct}
        gradedCount={gradedCount}
      />
      <ProofLedger />
      <ClosingCta estimatedPrice={estimatedPrice} percentile={percentile} gradedCount={gradedCount} />
      <Footer />
    </>
  );
}
