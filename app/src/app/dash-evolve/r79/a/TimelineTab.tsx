import { Activity, ArrowUpCircle, Check, CheckCircle2, Siren, type LucideIcon } from "lucide-react";
import type { TimelineEvent } from "./data";
import { BORDER, TEXT_AUX, TEXT_PRIMARY, cx } from "./tokens";
import { Card, CardHead } from "./ui";

const KIND_ICON: Record<TimelineEvent["kind"], { Icon: LucideIcon; color: string }> = {
  trigger: { Icon: Siren, color: "text-rose-400" },
  ack: { Icon: Check, color: "text-zinc-300" },
  escalate: { Icon: ArrowUpCircle, color: "text-orange-400" },
  note: { Icon: Activity, color: "text-sky-400" },
  resolve: { Icon: CheckCircle2, color: "text-emerald-400" },
};

export default function TimelineTab({ events, incidentId }: { events: TimelineEvent[]; incidentId: string }) {
  return (
    <Card>
      <CardHead title="Timeline" hint={`Chronological event log for ${incidentId}.`} />
      <ol className="mt-4 space-y-0">
        {events.map((ev, i) => {
          const { Icon, color } = KIND_ICON[ev.kind];
          const isLast = i === events.length - 1;
          return (
            <li key={`${ev.timeLabel}-${ev.label}`} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast ? <span aria-hidden="true" className={cx("absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-px", BORDER, "border-l")} /> : null}
              <span className={cx("relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border", BORDER, "bg-zinc-900")}>
                <Icon size={13} aria-hidden="true" className={color} />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <p className={cx("text-sm font-medium", TEXT_PRIMARY)}>{ev.label}</p>
                  <time className={cx("text-[11px] font-normal tabular-nums", TEXT_AUX)}>{ev.timeLabel} UTC</time>
                </div>
                <p className={cx("mt-0.5 text-sm font-normal leading-relaxed", TEXT_AUX)}>{ev.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
