import { CircleDollarSign, PackageCheck, TriangleAlert, Truck } from "lucide-react";
import type { Load } from "./data";
import { compactCurrencyFmt } from "./ui";

// Every number here is a reduce() over `rows` — the exact same array ShipmentsTable renders — so
// these totals can never disagree with what is on screen below them.
export function KpiStrip({ rows }: { rows: Load[] }) {
  const active = rows.filter((r) => r.status !== "Delivered" && r.status !== "Cancelled");
  const atRisk = rows.filter((r) => r.status === "At Risk" || r.status === "Delayed");
  const billableRows = rows.filter((r) => r.status !== "Cancelled");
  const totalRevenue = billableRows.reduce((sum, r) => sum + r.rate, 0);
  const totalCost = billableRows.reduce((sum, r) => sum + r.cost, 0);
  const avgMarginPct = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;

  const items = [
    {
      label: "Active loads",
      value: String(active.length),
      icon: Truck,
      tone: "text-zinc-900",
    },
    {
      label: "At risk / delayed",
      value: String(atRisk.length),
      icon: TriangleAlert,
      tone: atRisk.length > 0 ? "text-amber-700" : "text-zinc-900",
    },
    {
      label: "Board revenue",
      value: compactCurrencyFmt.format(totalRevenue),
      icon: CircleDollarSign,
      tone: "text-zinc-900",
    },
    {
      label: "Avg. margin",
      value: `${avgMarginPct.toFixed(1)}%`,
      icon: PackageCheck,
      tone: avgMarginPct >= 15 ? "text-emerald-700" : "text-zinc-900",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm"
          >
            <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {item.label}
            </dt>
            <dd
              className={`mt-1 text-[22px] font-semibold tabular-nums ${item.tone}`}
              style={{ fontFamily: "var(--font-display-grotesk)" }}
            >
              {item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
