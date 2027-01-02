"use client";

import { Search } from "lucide-react";
import { QUICK_TAGS, toggleQueryTag } from "../data";

interface QueryInputProps {
  query: string;
  onQueryChange: (next: string) => void;
}

/**
 * The one text field the whole page recomputes from. Quick tags below it are a second input
 * vocabulary over the exact same string — clicking one inserts or removes that phrase from the
 * field, never a separate filter state — so typing and clicking stay causally identical paths
 * into `scoreListings`.
 */
export function QueryInput({ query, onQueryChange }: QueryInputProps) {
  return (
    <div>
      <label
        htmlFor="query-input"
        className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]"
      >
        Search the pool
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#71717A]"
        />
        <input
          id="query-input"
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="e.g. jordan 1, size 10, deadstock"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border border-white/15 bg-[#0B0B0F] py-3 pl-10 pr-3.5 text-[15px] font-normal leading-[1.5] text-white placeholder:text-[#A1A1AA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
        />
      </div>

      <div role="group" aria-label="Quick search tags" className="mt-3 flex flex-wrap gap-2">
        {QUICK_TAGS.map((tag) => {
          const active = query.toLowerCase().includes(tag.toLowerCase());
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={active}
              onClick={() => onQueryChange(toggleQueryTag(query, tag))}
              className={
                "rounded-full border px-3 py-1.5 text-[12px] font-semibold tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] " +
                (active
                  ? "border-[#0F766E] bg-[#0F766E] text-white"
                  : "border-white/15 text-[#D4D4D8] hover:border-white/30")
              }
            >
              {tag}
            </button>
          );
        })}
      </div>
    </div>
  );
}
