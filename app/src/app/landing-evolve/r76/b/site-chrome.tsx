import { MARKETPLACE_NAME } from "./data";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-[#FAFAF9]">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-6 lg:px-10">
        <span className="text-base font-semibold tracking-[-0.01em] text-zinc-900">
          {MARKETPLACE_NAME}
        </span>
        <nav aria-label="Primary" className="hidden items-center gap-8 sm:flex">
          <a
            href="#trust-ledger"
            className={`text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 ${FOCUS_RING}`}
          >
            Trust ledger
          </a>
          <a
            href="#buyer-notes"
            className={`text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 ${FOCUS_RING}`}
          >
            Buyer notes
          </a>
        </nav>
        <a
          href="#claim-watch"
          className={`inline-flex h-10 items-center rounded-full bg-[#6E56CF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#5A3FB8] ${FOCUS_RING}`}
        >
          Start browsing
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-[#FAFAF9]">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p className="text-sm font-normal text-zinc-500">
          © 2026 {MARKETPLACE_NAME}. Trust weights are built from completed checks, not seller
          self-reports.
        </p>
        <nav aria-label="Footer" className="flex items-center gap-6">
          <a
            href="#trust-ledger"
            className={`text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 ${FOCUS_RING}`}
          >
            Trust ledger
          </a>
          <a
            href="#buyer-notes"
            className={`text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 ${FOCUS_RING}`}
          >
            Buyer notes
          </a>
        </nav>
      </div>
    </footer>
  );
}
