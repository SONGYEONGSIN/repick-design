import { ArrowRight } from "lucide-react";
import { ACCENT, FOCUS_RING, INK, ON_ACCENT_TEXT } from "./tokens";

// Persistent header — logo, nav, CTA — present on every scroll position. No client state is
// needed here (no menu toggle), so this stays a plain server-rendered component even though the
// rest of the route is a client tree; it is still rendered from inside the client root below.
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-8 lg:px-14">
        <a href="#main" className={`text-[17px] font-extrabold tracking-[-0.01em] ${FOCUS_RING}`} style={{ color: INK }}>
          repick
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          <a href="#deck" className={`text-[14px] font-semibold text-zinc-600 hover:text-zinc-900 ${FOCUS_RING}`}>
            How it works
          </a>
          <a href="#showcase" className={`text-[14px] font-semibold text-zinc-600 hover:text-zinc-900 ${FOCUS_RING}`}>
            Matches
          </a>
          <a href="#proof" className={`text-[14px] font-semibold text-zinc-600 hover:text-zinc-900 ${FOCUS_RING}`}>
            Sellers
          </a>
        </nav>

        <a
          href="#deck"
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-extrabold ${FOCUS_RING}`}
          style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
        >
          Get matched
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
