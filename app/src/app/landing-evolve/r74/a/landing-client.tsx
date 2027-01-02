"use client";

import { useMemo, useState } from "react";
import { computeDeductionTotal, computeFinalPrice, gradeFromDeduction } from "./data";
import Hero from "./hero";
import GradingTable from "./grading-table";
import DefectGrid from "./defect-grid";
import StatsBand from "./stats-band";
import ClosingCTA from "./closing-cta";
import { SiteFooter, SiteHeader } from "./site-chrome";

/**
 * The one piece of state the whole route needs: which defect ids are currently tagged. The
 * grade, the running deduction and the final price are all derived from it right here, so the
 * hero's tagger and the closing CTA at the bottom always read the same numbers — there's no
 * second copy of this math anywhere else on the page.
 */
export default function LandingClient() {
  const [taggedIds, setTaggedIds] = useState<string[]>([]);

  const toggleTag = (id: string) => {
    setTaggedIds((current) =>
      current.includes(id) ? current.filter((existing) => existing !== id) : [...current, id]
    );
  };

  const totalDeduction = useMemo(() => computeDeductionTotal(taggedIds), [taggedIds]);
  const grade = useMemo(() => gradeFromDeduction(totalDeduction), [totalDeduction]);
  const finalPrice = useMemo(() => computeFinalPrice(totalDeduction), [totalDeduction]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="bg-white">
        <Hero
          taggedIds={taggedIds}
          onToggle={toggleTag}
          totalDeduction={totalDeduction}
          finalPrice={finalPrice}
          grade={grade}
        />
        <GradingTable />
        <DefectGrid />
        <StatsBand />
        <ClosingCTA grade={grade} finalPrice={finalPrice} totalDeduction={totalDeduction} />
      </main>
      <SiteFooter />
    </>
  );
}
