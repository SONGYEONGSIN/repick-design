import { BRAND } from "./data";
import { FOCUS_RING, PROSE_FOOTER } from "./tokens";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <a href="#top" className={`text-[17px] font-extrabold tracking-[-0.01em] text-[#14120F] ${FOCUS_RING}`}>
          {BRAND}
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 sm:flex">
          <a href="#how-it-works" className={`text-[13px] font-semibold text-zinc-600 transition-colors hover:text-[#14120F] ${FOCUS_RING}`}>
            How it works
          </a>
          <a href="#showcase" className={`text-[13px] font-semibold text-zinc-600 transition-colors hover:text-[#14120F] ${FOCUS_RING}`}>
            Browse matches
          </a>
          <a href="#proof" className={`text-[13px] font-semibold text-zinc-600 transition-colors hover:text-[#14120F] ${FOCUS_RING}`}>
            Why people trust it
          </a>
        </nav>

        <a
          href="#match-quiz"
          className={`inline-flex h-9 items-center rounded-full bg-[#047857] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#036247] ${FOCUS_RING}`}
        >
          Get matched
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-[#FAFAFA]">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-5 py-12 sm:px-8 sm:py-14 lg:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[15px] font-extrabold text-[#14120F]">{BRAND}</p>
            <p className={`mt-2 text-[12px] font-normal leading-relaxed text-zinc-500 ${PROSE_FOOTER}`}>
              Every listing on {BRAND} carries a match score, a condition grade, and a seller
              verification check — computed before it ever reaches your results, not after.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#how-it-works" className={`text-[13px] font-semibold text-zinc-600 hover:text-[#14120F] ${FOCUS_RING}`}>
              How it works
            </a>
            <a href="#showcase" className={`text-[13px] font-semibold text-zinc-600 hover:text-[#14120F] ${FOCUS_RING}`}>
              Browse matches
            </a>
            <a href="#proof" className={`text-[13px] font-semibold text-zinc-600 hover:text-[#14120F] ${FOCUS_RING}`}>
              Why people trust it
            </a>
            <a href="#closing" className={`text-[13px] font-semibold text-zinc-600 hover:text-[#14120F] ${FOCUS_RING}`}>
              Get matched
            </a>
          </nav>
        </div>
        <p className="text-[12px] font-normal text-zinc-500">
          © 2026 {BRAND}. Match percentages are recomputed per answer set, not fixed per category.
        </p>
      </div>
    </footer>
  );
}
