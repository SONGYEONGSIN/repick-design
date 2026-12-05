"use client";

import { SERVICE_ORDER, fmtPct1, fmtPct3, fmtSignedBps, serviceSlo, type Service } from "./data";
import { BulletGauge, Card, CardTitle, FOCUS, InspectableSparkline } from "./ui";

const SLO_LABEL = ["13d ago", "12d ago", "11d ago", "10d ago", "9d ago", "8d ago", "7d ago", "6d ago", "5d ago", "4d ago", "3d ago", "2d ago", "Yesterday", "Today"];

/**
 * The page's small-multiples device: one bullet gauge per service, each scaled to a shared
 * [target − 0.4, 100.02] domain so cards stay visually comparable. Clicking a card is the ONE
 * selection axis this grid owns — it only ever sets `pinnedServiceId`, which the incidents panel
 * below reads. It never touches the service directory table's own sort, filter, or that table's
 * own per-row hover inspector (a deliberately separate, un-synced axis — see
 * `ServiceDirectoryTable`). Each card's sparkline carries its own local hover/focus inspector
 * (axis B), independent of every other card and of the click-to-pin axis.
 */
export function ServiceSloGrid({ services, pinnedServiceId, onTogglePin }: { services: Service[]; pinnedServiceId: string | null; onTogglePin: (id: string) => void }) {
  return (
    <Card>
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle>Service SLO grid</CardTitle>
          <p className="mt-0.5 text-xs font-normal text-zinc-400">Fixed 14-day attainment vs. target — independent of the hero&rsquo;s reporting window above</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-xs font-normal text-zinc-400">
          <span className="h-2 w-2 shrink-0 rounded-full bg-teal-400" aria-hidden="true" />
          Actual
          <span className="ml-2 h-2.5 w-0.5 shrink-0 rounded-full bg-zinc-200" aria-hidden="true" />
          Target
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICE_ORDER.map((id) => {
          const service = services.find((s) => s.id === id);
          if (!service) return null;
          const slo = serviceSlo(service);
          const pinned = pinnedServiceId === service.id;
          const Icon = service.icon;
          const domainMin = service.target - 0.4;
          const gaugeTone: "teal" | "amber" | "rose" = slo.current >= service.target ? "teal" : slo.current >= service.target - 0.15 ? "amber" : "rose";
          const uptimeUp = slo.deltaBps >= 0;
          const label = `${service.name}: ${fmtPct3(slo.current)} attainment against a ${fmtPct3(service.target)} target, error budget ${fmtPct1(slo.budgetRemainingPct)} remaining.`;

          return (
            // The pin control is a full-card overlay button *behind* the content (z-0), and the
            // content above it (z-10) is `pointer-events-none` except for the sparkline's own
            // wrapper, which re-enables pointer events for just that element. This keeps the card
            // a single click target everywhere except the sparkline's own hit area, without ever
            // nesting one <button> inside another (invalid HTML that both browsers "fix" by
            // flattening the DOM and that would hydrate-mismatch against the server-rendered tree).
            <div key={service.id} className="relative min-w-0">
              <button
                type="button"
                aria-pressed={pinned}
                aria-label={`${pinned ? "Unpin" : "Pin"} ${service.name} in the incidents panel below`}
                onClick={() => onTogglePin(service.id)}
                className={`${FOCUS} absolute inset-0 z-0 rounded-xl border transition-colors motion-reduce:transition-none ${
                  pinned ? "border-teal-400/60 bg-teal-500/[0.08]" : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
                }`}
              />
              <div className="relative z-[1] min-w-0 p-3.5 pointer-events-none">
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                    <span className="min-w-0 truncate text-sm font-semibold text-zinc-50">{service.name}</span>
                  </span>
                  <span className={`shrink-0 text-xs font-medium tabular-nums ${uptimeUp ? "text-emerald-300" : "text-rose-300"}`}>{fmtSignedBps(slo.deltaBps)}</span>
                </div>

                <div className="mt-2 flex min-w-0 items-baseline justify-between gap-2">
                  <span className="truncate text-lg font-semibold tabular-nums text-zinc-50">{fmtPct3(slo.current)}</span>
                  <span className="shrink-0 text-[11px] font-normal tabular-nums text-zinc-400">target {fmtPct3(service.target)}</span>
                </div>

                <div className="mt-2.5">
                  <BulletGauge value={slo.current} target={service.target} min={domainMin} max={100.02} label={label} tone={gaugeTone} />
                </div>

                <div className="mt-3 flex min-w-0 items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-normal text-zinc-400">Budget remaining {fmtPct1(slo.budgetRemainingPct)}</p>
                  <span className="pointer-events-auto">
                    <InspectableSparkline values={slo.sparkline} labels={SLO_LABEL} ariaLabel={`${service.name} 14-day uptime trend`} formatValue={fmtPct3} />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
