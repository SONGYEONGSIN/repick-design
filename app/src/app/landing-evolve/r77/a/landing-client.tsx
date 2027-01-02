"use client";

import { Menu, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { ClosingCta } from "./closing-cta";
import { criterionLabel, DEFAULT_ORDER, rankListings, type CriterionId } from "./data";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { SocialProof } from "./social-proof";
import { ValueSection } from "./value-section";

const NAV_LINKS = [
  { href: "#product-preview", label: "Browse matches" },
  { href: "#how-it-works", label: "How ranking works" },
  { href: "#get-matched", label: "Get matched" },
];

export function LandingClient() {
  const [order, setOrder] = useState<CriterionId[]>(DEFAULT_ORDER);
  const [menuOpen, setMenuOpen] = useState(false);

  const ranked = useMemo(() => rankListings(order), [order]);

  const announce = useMemo(
    () =>
      `Priority order updated: ${order
        .map((id, index) => `${index + 1}, ${criterionLabel(id)}`)
        .join(", ")}.`,
    [order],
  );

  const handleReorder = useCallback((next: CriterionId[]) => {
    setOrder(next);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#111113]">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-[6px] focus-visible:bg-[#059669] focus-visible:px-4 focus-visible:py-2 focus-visible:text-[14px] focus-visible:font-semibold focus-visible:text-[#111113] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4 sm:px-10 lg:px-16">
          <a
            href="#main-content"
            className="rounded-[4px] text-[17px] font-extrabold tracking-[-0.01em] text-[#111113] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
          >
            repick
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[14px] font-semibold text-zinc-600 transition-colors hover:text-[#111113] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="#get-matched"
              className="rounded-[7px] bg-[#059669] px-4 py-2 text-[14px] font-semibold text-[#111113] transition-colors hover:bg-[#047857] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            >
              Get matched
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-[7px] text-[#111113] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Primary"
            className="border-t border-zinc-200 px-6 py-4 lg:hidden"
          >
            <ul className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block text-[15px] font-semibold text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#get-matched"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex rounded-[7px] bg-[#059669] px-4 py-2 text-[14px] font-semibold text-[#111113] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
                >
                  Get matched
                </a>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="main-content">
        <Hero order={order} ranked={ranked} onReorder={handleReorder} announce={announce} />
        <ProductPreview ranked={ranked} order={order} />
        <ValueSection ranked={ranked} order={order} />
        <SocialProof />
        <ClosingCta ranked={ranked} order={order} />
      </main>

      <footer className="border-t border-zinc-200 px-6 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] font-semibold text-[#111113]">repick</p>
          <p className="max-w-[23rem] text-[12px] leading-[1.6] text-zinc-500">
            Four listings, one fixed pool, shown throughout this page. Every match
            score and ranking above is computed live from the priority order you
            set — nothing here is precomputed for a specific order.
          </p>
        </div>
      </footer>
    </div>
  );
}
