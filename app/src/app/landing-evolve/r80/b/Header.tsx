"use client";

import { Bike } from "lucide-react";
import { FOCUS } from "./tokens";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0F]/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 md:px-10">
        <a href="#top" className={`flex items-center gap-2 text-[#F5F5F7] ${FOCUS}`}>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#22C55E] text-[#0B0B0F]"
          >
            <Bike className="h-4 w-4" strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.02em]">repick</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#preview"
            className={`text-sm font-semibold text-[#A1A1AA] hover:text-[#F5F5F7] ${FOCUS}`}
          >
            Recently sold
          </a>
          <a
            href="#value"
            className={`text-sm font-semibold text-[#A1A1AA] hover:text-[#F5F5F7] ${FOCUS}`}
          >
            Why repick
          </a>
          <a
            href="#proof"
            className={`text-sm font-semibold text-[#A1A1AA] hover:text-[#F5F5F7] ${FOCUS}`}
          >
            Sellers
          </a>
        </nav>

        <a
          href="#top"
          className={`rounded-full bg-[#22C55E] px-4 py-2 text-sm font-semibold text-[#0B0B0F] ${FOCUS}`}
        >
          Get your offer
        </a>
      </div>
    </header>
  );
}
