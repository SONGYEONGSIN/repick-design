"use client";

import { useMemo, useState } from "react";
import { ListingCard } from "./listing-card";
import { Reveal } from "./reveal";
import { LISTINGS, type TasteProfile } from "./data";
import { ACCENT, CAPTION, EYEBROW, FOCUS_RING, INK, ON_ACCENT_TEXT, SURFACE } from "./tokens";

interface ShowcaseProps {
  profile: TasteProfile;
}

const CATEGORIES = ["All", ...Array.from(new Set(LISTINGS.map((l) => l.category)))];

// The secondary, non-swipe product-preview interaction: filter chips over the same rich card
// design used in the deck. Until the visitor picks a chip themselves, the active filter follows
// the live taste profile from the hero above — whichever category they've been accepting most —
// so this grid is a second, independent proof that the swipe state keeps affecting the page past
// the hero, not just a static section parked after it.
export function Showcase({ profile }: ShowcaseProps) {
  const [manualCategory, setManualCategory] = useState<string | null>(null);
  const autoCategory = profile.topCategory ?? "All";
  const activeCategory = manualCategory ?? autoCategory;
  const isFollowingProfile = manualCategory === null && profile.topCategory !== null;

  const filtered = useMemo(
    () => (activeCategory === "All" ? LISTINGS : LISTINGS.filter((l) => l.category === activeCategory)),
    [activeCategory],
  );

  return (
    <section id="showcase" className="px-4 py-24 sm:px-8 sm:py-28 lg:px-14" style={{ backgroundColor: SURFACE }}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            02 / 05 &middot; more matches
          </p>
          <h2
            className="mt-3 text-[clamp(1.8rem,1.3rem+2vw,2.3rem)]"
            style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 800, letterSpacing: "-0.015em", color: INK }}
          >
            More matches like these
          </h2>
          <p className={`${CAPTION} mt-2`}>
            {manualCategory !== null
              ? "Showing your selected category. Clear the filter to let it follow your taste profile again."
              : isFollowingProfile
                ? `Following your taste profile: showing ${activeCategory.toLowerCase()} first, since that's what you've accepted most.`
                : "Showing the full catalog for now. Accept a card in the deck above and this filter starts following your taste."}
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-6 flex flex-wrap gap-2" as="div">
          <div role="group" aria-label="Filter matches by category" className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const active = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setManualCategory(category)}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    active ? "border-transparent" : "border-zinc-300 text-zinc-600 hover:bg-white"
                  }`}
                  style={active ? { backgroundColor: ACCENT, color: ON_ACCENT_TEXT } : undefined}
                >
                  {category}
                </button>
              );
            })}
          </div>
          {manualCategory !== null && (
            <button
              type="button"
              onClick={() => setManualCategory(null)}
              className={`inline-flex min-h-9 items-center rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-zinc-500 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-800 ${FOCUS_RING}`}
            >
              Follow my taste profile
            </button>
          )}
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((listing, index) => (
            <Reveal key={listing.id} delay={Math.min(index * 0.05, 0.2)}>
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
