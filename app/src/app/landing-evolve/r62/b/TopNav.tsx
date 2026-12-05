import { FG, FOCUS_RING, MUTED } from "./tokens";

export function TopNav() {
  return (
    <header className="border-b px-4 py-3.5 sm:px-8 lg:px-12" style={{ borderColor: "#E4E4E7" }}>
      <div className="mx-auto flex max-w-[1180px] items-center justify-between">
        <span className="text-[15px] font-semibold tracking-[-0.02em]" style={{ color: FG }}>
          repick
        </span>
        <a href="#explore" className={`text-[13px] font-semibold ${FOCUS_RING}`} style={{ color: MUTED }}>
          Browse listings
        </a>
      </div>
    </header>
  );
}
