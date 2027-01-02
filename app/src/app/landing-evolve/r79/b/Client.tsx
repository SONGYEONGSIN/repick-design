"use client";

import { useMemo, useState } from "react";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_TOP, scoreListings } from "./data";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ValueSection } from "./ValueSection";

export default function LandingClient() {
  const [query, setQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const { ranked, total, isSearching, words } = useMemo(() => scoreListings(query), [query]);

  const visible = useMemo(
    () => (verifiedOnly ? ranked.filter((r) => r.listing.verified) : ranked),
    [ranked, verifiedOnly],
  );

  // The one thread the whole page carries: the current keyword-search top match, with a
  // permanent, always-visible fallback to the catalog's overall top pick when nothing
  // matches the typed query (never a blank proof card, never a hardcoded literal).
  const top = ranked[0] ?? DEFAULT_TOP;
  const isFallback = isSearching && ranked.length === 0;
  const matchCount = ranked.length;

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-zinc-900">
      <Header />

      <main>
        <Hero
          query={query}
          onQueryChange={setQuery}
          matchCount={matchCount}
          total={total}
          isSearching={isSearching}
          top={top}
          isFallback={isFallback}
          words={words}
        />

        <ProductPreview
          query={query}
          isSearching={isSearching}
          words={words}
          ranked={ranked}
          visible={visible}
          verifiedOnly={verifiedOnly}
          setVerifiedOnly={setVerifiedOnly}
          onClearSearch={() => setQuery("")}
          topId={top.listing.id}
        />

        <ValueSection
          query={query}
          isSearching={isSearching}
          isFallback={isFallback}
          matchCount={matchCount}
          total={total}
          top={top}
        />

        <SocialProof />

        <ClosingCta query={query} isSearching={isSearching} isFallback={isFallback} top={top} />
      </main>

      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-10 text-sm text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p className="font-extrabold text-zinc-900">repick</p>
          <p>Eight listings shown for demonstration. Prices and condition notes are illustrative.</p>
        </div>
      </footer>
    </div>
  );
}
