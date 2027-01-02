"use client";

import { ShieldCheck } from "lucide-react";
import { ACCENT, BORDER, FOCUS_RING, MUTED } from "./tokens";

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 backdrop-blur"
      style={{ borderBottom: `1px solid ${BORDER}`, backgroundColor: "rgba(11,11,15,0.88)" }}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4 sm:px-10 lg:px-16">
        <a href="#top" className={`flex items-center gap-2 text-white ${FOCUS_RING}`}>
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full"
            style={{ backgroundColor: ACCENT }}
          >
            <ShieldCheck className="size-4 text-white" strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">repick</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#verify"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-white ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Verify listings
          </a>
          <a
            href="#value"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-white ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Why repick
          </a>
          <a
            href="#proof"
            className={`text-sm font-semibold transition-colors motion-reduce:transition-none hover:text-white ${FOCUS_RING}`}
            style={{ color: MUTED }}
          >
            Seller stories
          </a>
        </nav>

        <a
          href="#sell"
          className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${FOCUS_RING}`}
          style={{ backgroundColor: ACCENT }}
        >
          Start selling
        </a>
      </div>
    </header>
  );
}
