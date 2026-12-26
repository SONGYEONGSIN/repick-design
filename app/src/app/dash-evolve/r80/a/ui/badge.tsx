import { CheckCircle2, CircleDashed, CircleSlash, FlaskConical, GitBranch, type LucideIcon, XCircle } from "lucide-react";
import type { ModelStatus, Outcome } from "../data";
import { STATUS_LABEL } from "../data";

const toneClasses: Record<string, string> = {
  emerald: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20",
  amber: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20",
  zinc: "bg-white/5 text-zinc-400 ring-1 ring-inset ring-white/10",
  rose: "bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20",
  sky: "bg-sky-500/10 text-sky-400 ring-1 ring-inset ring-sky-500/20",
};

function BadgeShell({ tone, icon: Icon, children }: { tone: keyof typeof toneClasses; icon: LucideIcon; children: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none ${toneClasses[tone]}`}
    >
      <Icon className="size-3" aria-hidden="true" />
      {children}
    </span>
  );
}

const STATUS_TONE: Record<ModelStatus, { tone: keyof typeof toneClasses; icon: LucideIcon }> = {
  live: { tone: "emerald", icon: CheckCircle2 },
  "live-b": { tone: "sky", icon: GitBranch },
  canary: { tone: "amber", icon: FlaskConical },
  shadow: { tone: "zinc", icon: CircleDashed },
  deprecated: { tone: "zinc", icon: CircleSlash },
};

export function StatusBadge({ status }: { status: ModelStatus }) {
  const cfg = STATUS_TONE[status];
  return (
    <BadgeShell tone={cfg.tone} icon={cfg.icon}>
      {STATUS_LABEL[status]}
    </BadgeShell>
  );
}

const OUTCOME_TONE: Record<Outcome, { tone: keyof typeof toneClasses; icon: LucideIcon; label: string }> = {
  accepted: { tone: "emerald", icon: CheckCircle2, label: "Accepted" },
  declined: { tone: "zinc", icon: XCircle, label: "Declined" },
  disputed: { tone: "amber", icon: FlaskConical, label: "Disputed" },
};

export function OutcomeBadge({ outcome }: { outcome: Outcome }) {
  const cfg = OUTCOME_TONE[outcome];
  return (
    <BadgeShell tone={cfg.tone} icon={cfg.icon}>
      {cfg.label}
    </BadgeShell>
  );
}
