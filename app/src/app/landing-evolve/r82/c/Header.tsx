"use client";

import { SlidersHorizontal } from "lucide-react";
import { ACCENT, BORDER, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT } from "./tokens";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 backdrop-blur"
      style={{ borderBottom: `1px solid ${BORDER}`, backgroundColor: "rgba(253,251,254,0.88)" }}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-16">
        <a href="#top" className={`flex items-center gap-2 ${FOCUS_RING}`} style={{ color: FG }}>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full"
            style={{ backgroundColor: ACCENT }}
          >
            <SlidersHorizontal className="size-4" style={{ color: ON_ACCENT_TEXT }} strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">repick</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#allocate"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-[#1B1420] ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Priority mix
          </a>
          <a
            href="#match"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-[#1B1420] ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Matches
          </a>
          <a
            href="#stories"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-[#1B1420] ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Seller stories
          </a>
        </nav>

        <a
          href="#sell"
          className={`rounded-full px-4 py-2 text-sm font-semibold ${FOCUS_RING}`}
          style={{ backgroundColor: FG, color: "#FFFFFF" }}
        >
          List an item
        </a>
      </div>
    </header>
  );
}
