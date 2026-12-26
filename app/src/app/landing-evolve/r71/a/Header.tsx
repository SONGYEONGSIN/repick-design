import { Camera } from "lucide-react";
import { GHOST_BUTTON, TOP_NAV_LINK } from "./styles";

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <a href="#top" className={`${TOP_NAV_LINK} flex items-center gap-2 text-white`}>
        <Camera className="h-5 w-5" style={{ color: "#FDA4AF" }} aria-hidden="true" />
        <span className="text-base font-extrabold tracking-[-0.01em]">repick</span>
      </a>
      <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
        <a href="#showcase" className={TOP_NAV_LINK}>
          Showcase
        </a>
        <a href="#value" className={TOP_NAV_LINK}>
          Value
        </a>
        <a href="#proof" className={TOP_NAV_LINK}>
          Reviews
        </a>
      </nav>
      <a href="#start" className={GHOST_BUTTON}>
        Get started
      </a>
    </header>
  );
}
