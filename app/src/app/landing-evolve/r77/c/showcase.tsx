"use client";

import { useMemo, useState } from "react";
import { SHOWCASE_FILTERS, SHOWCASE_ITEMS, type ProductItem } from "./data";
import { ACCENT_SMALL, FOCUS_RING, MUTED_TEXT, ON_ACCENT_TEXT_SMALL, PROSE_SHOWCASE_INTRO } from "./tokens";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";

// The secondary product-preview interaction: a filter toggle group that genuinely re-slices the
// same SHOWCASE_ITEMS array the quiz result cards are drawn from — not a cosmetic tab switch.
export function Showcase() {
  const [filter, setFilter] = useState<(typeof SHOWCASE_FILTERS)[number]["id"]>("all");

  const filtered = useMemo<ProductItem[]>(() => {
    if (filter === "all") return SHOWCASE_ITEMS;
    return SHOWCASE_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  return (
    <section id="showcase" className="bg-white px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-semibold tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
                Browse matches
              </p>
              <h2
                className="mt-2 text-[28px] font-extrabold leading-tight text-[#14120F] sm:text-[34px]"
                style={{ fontFamily: "var(--font-display-wide)" }}
              >
                A sample from every branch of the quiz
              </h2>
              <p className={`mt-3 text-[16px] font-normal leading-relaxed ${MUTED_TEXT} ${PROSE_SHOWCASE_INTRO}`}>
                Every card below already carries the same four checks your quiz result did:
                match score, condition grade, seller verification, and retail discount.
              </p>
            </div>

            <div role="group" aria-label="Filter matches by category" className="flex shrink-0 flex-wrap gap-1.5 rounded-full border border-zinc-200 p-1">
              {SHOWCASE_FILTERS.map((option) => {
                const active = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option.id)}
                    className={`${FOCUS_RING} rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors`}
                    style={{
                      backgroundColor: active ? ACCENT_SMALL : "transparent",
                      color: active ? ON_ACCENT_TEXT_SMALL : "#52525B",
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item, i) => (
            <Reveal key={item.id} as="li" delay={(i % 4) * 0.06}>
              <ProductCard item={item} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
