"use client";

import { Crosshair } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0F]/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 md:px-10">
        <a
          href="#top"
          className="flex items-center gap-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A3E635] text-[#0B0B0F]"
          >
            <Crosshair className="h-4 w-4" strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">
            repick
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#preview"
            className="inline-block py-2 text-sm font-semibold text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
          >
            The listing
          </a>
          <a
            href="#value"
            className="inline-block py-2 text-sm font-semibold text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
          >
            Why repick
          </a>
          <a
            href="#members"
            className="inline-block py-2 text-sm font-semibold text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
          >
            Members
          </a>
        </nav>

        <a
          href="#top"
          className="rounded-full bg-[#A3E635] px-4 py-2 text-sm font-semibold text-[#0B0B0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Find your price
        </a>
      </div>
    </header>
  );
}
