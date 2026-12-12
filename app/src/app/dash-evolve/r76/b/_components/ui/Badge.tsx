import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "accentStrong" | "outline";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-zinc-800 text-zinc-300 border border-white/10",
  accent: "bg-violet-400/10 text-violet-300 border border-violet-400/30",
  accentStrong: "bg-violet-500/15 text-violet-200 border border-violet-400/40",
  outline: "bg-transparent text-zinc-400 border border-dashed border-white/20",
};

export function Badge({
  children,
  icon: Icon,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${TONE_CLASSES[tone]} ${className}`}
    >
      {Icon ? <Icon className="h-3 w-3" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
