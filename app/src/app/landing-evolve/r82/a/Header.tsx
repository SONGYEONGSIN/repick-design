import { FOCUS_RING } from "./theme";

const NAV = [
  { href: "#product-preview", label: "Listings" },
  { href: "#value", label: "How it works" },
  { href: "#social-proof", label: "Reviews" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0F]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <p className="text-base font-extrabold tracking-[-0.01em] text-white">
          repick <span className="text-rose-300">Fairmark</span>
        </p>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className={`rounded-[3px] text-sm font-semibold text-zinc-300 hover:text-white ${FOCUS_RING}`}>
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#cta"
          className={`inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0B0B0F] hover:bg-zinc-200 ${FOCUS_RING}`}
        >
          Get early access
        </a>
      </div>
    </header>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B0B0F]"
    >
      Skip to content
    </a>
  );
}
