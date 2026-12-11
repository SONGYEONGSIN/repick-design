import { Radio, Clock, CircleCheckBig, TriangleAlert, Flag } from "lucide-react";
import type { FlightStatus } from "../lib/data";
import { round1 } from "../lib/format";

const ACCENT = "#F97316";

export function StatusBadge({ status }: { status: FlightStatus }) {
  if (status === "live") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium`}
        style={{ borderColor: `${ACCENT}4D`, backgroundColor: `${ACCENT}1A`, color: "#FDBA74" }}
      >
        <Radio className="h-3 w-3 shrink-0" aria-hidden="true" />
        Live
      </span>
    );
  }
  if (status === "scheduled") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        Scheduled
      </span>
    );
  }
  // Ended: signalled with a dashed border rather than a dimmed/opacity
  // treatment, so the badge text stays at full contrast (no blanket
  // ancestor opacity, per the muted/disabled rule).
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-dashed border-white/15 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
      <CircleCheckBig className="h-3 w-3 shrink-0" aria-hidden="true" />
      Ended
    </span>
  );
}

// Pacing has three tiers, all rendered with the same single accent hue
// (never a second hue) at escalating intensity, and always paired with an
// icon + explicit text so the tier never rides on color alone — including
// the "over" tier, which spells out the multiple ("1.1x over") instead of
// just clamping the bar and leaving the raw percentage to imply severity.
export function PacingBadge({ pacing, compact = false }: { pacing: number; compact?: boolean }) {
  if (pacing > 100) {
    const multiple = round1(pacing / 100);
    return (
      <span
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium"
        style={{ borderColor: `${ACCENT}66`, backgroundColor: `${ACCENT}26`, color: "#FDBA74" }}
      >
        <TriangleAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
        {compact ? `${multiple}x` : `${multiple}x over`}
      </span>
    );
  }
  if (pacing >= 90) {
    return (
      <span
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium"
        style={{ borderColor: `${ACCENT}33`, backgroundColor: `${ACCENT}0D`, color: "#FDBA74" }}
      >
        <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
        {pacing}% near cap
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300 tabular-nums">
      {pacing}% paced
    </span>
  );
}
