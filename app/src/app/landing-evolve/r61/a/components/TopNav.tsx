import { ShieldCheck } from "lucide-react";

export default function TopNav() {
  return (
    <header className="border-b border-zinc-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <span
          className="flex items-center gap-1.5 text-[17px] font-extrabold tracking-[-0.02em] text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          <ShieldCheck aria-hidden="true" className="h-5 w-5 text-emerald-600" />
          repick
        </span>
        <a
          href="#closing-cta"
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-zinc-700 outline-none transition-colors hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Sign in
        </a>
      </div>
    </header>
  );
}
