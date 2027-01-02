import { MARKETPLACE_NAME } from "./data";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between px-6 lg:px-10">
        <span className="text-base font-semibold tracking-[-0.01em] text-zinc-900">
          {MARKETPLACE_NAME}
        </span>
        <nav aria-label="Primary" className="hidden items-center gap-8 sm:flex">
          <a
            href="#how-grading-works"
            className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            How grading works
          </a>
          <a
            href="#inspection-network"
            className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Inspection network
          </a>
        </nav>
        <a
          href="#get-started"
          className="inline-flex h-10 items-center rounded-full bg-teal-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          Start a listing
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p className="text-sm font-normal text-zinc-500">
          © 2026 {MARKETPLACE_NAME}. Condition grades are set by trained inspectors, not sellers.
        </p>
        <nav aria-label="Footer" className="flex items-center gap-6">
          <a
            href="#how-grading-works"
            className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Grading rubric
          </a>
          <a
            href="#inspection-network"
            className="text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Inspectors
          </a>
        </nav>
      </div>
    </footer>
  );
}
