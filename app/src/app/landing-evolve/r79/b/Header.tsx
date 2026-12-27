import { FOCUS_RING } from "./ui";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-[#FAF9F7]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10">
        <a
          href="#top"
          className={`font-extrabold text-lg tracking-[-0.02em] text-zinc-900 ${FOCUS_RING}`}
        >
          repick
        </a>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-zinc-600 md:flex">
          <a href="#keyword-search" className={`hover:text-zinc-900 ${FOCUS_RING}`}>
            Search
          </a>
          <a href="#preview" className={`hover:text-zinc-900 ${FOCUS_RING}`}>
            Catalog
          </a>
          <a href="#value" className={`hover:text-zinc-900 ${FOCUS_RING}`}>
            How it works
          </a>
          <a href="#proof" className={`hover:text-zinc-900 ${FOCUS_RING}`}>
            Reviews
          </a>
        </nav>
        <a
          href="#keyword-search"
          className={`rounded-full bg-[#E11D48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE123C] ${FOCUS_RING}`}
        >
          Start searching
        </a>
      </div>
    </header>
  );
}
