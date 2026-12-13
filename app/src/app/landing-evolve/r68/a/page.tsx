"use client";

import { useMemo, useState } from "react";
import { Hero } from "./_components/Hero";
import { ProductPreview } from "./_components/ProductPreview";
import { ValueSection } from "./_components/ValueSection";
import { SocialProof } from "./_components/SocialProof";
import { ClosingCta } from "./_components/ClosingCta";
import { DEFAULT_QUERY, scoreListings, computeStats } from "./data";

/**
 * repick — "Query Ledger". A free-text search field is the only piece of interactive state this
 * route owns (quick tags and the product-grid sort both just edit or re-read it). Everything
 * else — every card's score, every lit-up reasoning tag, the ledger strip, the three value
 * panels and the closing line — is a pure derivation of that one string, computed once here with
 * `useMemo` and threaded down as props, so no section can ever show a number another section
 * disagrees with.
 */
export default function Page() {
  const [query, setQuery] = useState(DEFAULT_QUERY);

  const scored = useMemo(() => scoreListings(query), [query]);
  const stats = useMemo(() => computeStats(scored), [scored]);

  return (
    <main id="top" className="bg-[#0B0B0F]">
      <Hero query={query} onQueryChange={setQuery} scored={scored} stats={stats} />
      <ProductPreview scored={scored} />
      <ValueSection stats={stats} query={query} />
      <SocialProof />
      <ClosingCta query={query} stats={stats} />
      <footer className="border-t border-white/10 bg-[#0B0B0F] px-4 py-8 text-center sm:px-6">
        <p className="text-[12px] font-normal text-[#A1A1AA]">
          repick scores one fixed pool of listings against whatever you type — nothing here is a
          preview of a larger catalog.
        </p>
      </footer>
    </main>
  );
}
