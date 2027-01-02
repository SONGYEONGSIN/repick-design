"use client";

import { Scale } from "lucide-react";
import { FOCUS_RING, ACCENT_FILL, ON_ACCENT_TEXT, MUTED_TEXT, FOCUS_RING_ON_ACCENT } from "./tokens";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 border-b bg-[#FAF8F4]/90 backdrop-blur"
      style={{ borderColor: "#E4DFD4" }}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <a
          href="#top"
          className={`flex items-center gap-2 rounded-md text-[#15140F] ${FOCUS_RING}`}
        >
          <span
            aria-hidden="true"
            className={`flex h-8 w-8 items-center justify-center rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT}`}
          >
            <Scale className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">repick</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a href="#preview" className={`rounded-md text-sm font-semibold ${MUTED_TEXT} hover:text-[#15140F] ${FOCUS_RING}`}>
            Listings
          </a>
          <a href="#diff" className={`rounded-md text-sm font-semibold ${MUTED_TEXT} hover:text-[#15140F] ${FOCUS_RING}`}>
            The diff ledger
          </a>
          <a href="#proof" className={`rounded-md text-sm font-semibold ${MUTED_TEXT} hover:text-[#15140F] ${FOCUS_RING}`}>
            Sellers
          </a>
        </nav>

        <a
          href="#start"
          className={`rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT} px-4 py-2 text-sm font-semibold ${FOCUS_RING_ON_ACCENT}`}
        >
          Start a listing
        </a>
      </div>
    </header>
  );
}
