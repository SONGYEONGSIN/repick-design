"use client";

import { GitCompareArrows } from "lucide-react";
import { ACCENT, BORDER, BG, FOCUS_RING, FOCUS_RING_ON_INK, INK, MUTED, ON_ACCENT_INK } from "./tokens";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur"
      style={{ borderColor: BORDER, backgroundColor: `${BG}E6` }}
    >
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
        <a href="#top" className={`flex items-center gap-2 rounded-md py-1 ${FOCUS_RING}`} style={{ color: INK }}>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: ACCENT, color: ON_ACCENT_INK }}
          >
            <GitCompareArrows className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.02em]">repick</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <a href="#preview" className={`rounded-md px-1 py-2 text-sm font-semibold hover:text-[#0B0B0F] ${FOCUS_RING}`} style={{ color: MUTED }}>
            Listings
          </a>
          <a href="#value" className={`rounded-md px-1 py-2 text-sm font-semibold hover:text-[#0B0B0F] ${FOCUS_RING}`} style={{ color: MUTED }}>
            Triple Check
          </a>
          <a href="#proof" className={`rounded-md px-1 py-2 text-sm font-semibold hover:text-[#0B0B0F] ${FOCUS_RING}`} style={{ color: MUTED }}>
            Sellers
          </a>
        </nav>

        <a
          href="#closing"
          className={`rounded-full px-4 py-2 text-sm font-semibold ${FOCUS_RING_ON_INK}`}
          style={{ backgroundColor: INK, color: "#FFFFFF" }}
        >
          List an item
        </a>
      </div>
    </header>
  );
}
