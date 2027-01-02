"use client";

import { Scale } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E7E5] bg-[#FAFAFA]/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 md:px-10">
        <a
          href="#top"
          className="flex items-center gap-2 text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0284C7] text-[#0B0D10]"
          >
            <Scale className="h-4 w-4" strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">
            repick
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#preview"
            className="text-sm font-semibold text-[#3A3F45] hover:text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            Catalog
          </a>
          <a
            href="#value"
            className="text-sm font-semibold text-[#3A3F45] hover:text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            Why repick
          </a>
          <a
            href="#members"
            className="text-sm font-semibold text-[#3A3F45] hover:text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            Members
          </a>
        </nav>

        <a
          href="#top"
          className="rounded-full bg-[#0B0D10] px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
        >
          Start comparing
        </a>
      </div>
    </header>
  );
}
