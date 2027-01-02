import { ClipboardCheck, PackageCheck } from "lucide-react";
import type { Sku } from "./data";
import { formatDate, onHand, units } from "./data";
import { Card } from "./ui";

/** Every entry here is derived straight from fields already on the SKU record (the cycle-count
 *  date, the open PO's created date) — nothing invented, nothing random, so the log can never
 *  disagree with the stats shown elsewhere in this pane. */
export default function ActivityLog({ sku }: { sku: Sku }) {
  const entries: Array<{ id: string; iso: string; icon: typeof ClipboardCheck; text: string }> = [
    {
      id: "cycle-count",
      iso: sku.lastCycleCountIso,
      icon: ClipboardCheck,
      text: `Cycle count completed, ${units(onHand(sku))} units confirmed across ${sku.locations.length} location${sku.locations.length === 1 ? "" : "s"}.`,
    },
  ];
  if (sku.openPO) {
    entries.push({
      id: "po-created",
      iso: sku.openPO.createdIso,
      icon: PackageCheck,
      text: `${sku.openPO.poNumber} created for ${units(sku.openPO.qty)} units, due ${formatDate(sku.openPO.etaIso)}.`,
    });
  }
  entries.sort((a, b) => (a.iso < b.iso ? 1 : -1));

  return (
    <Card className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-zinc-50">Recent activity</h3>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => {
          const Icon = e.icon;
          return (
            <li key={e.id} className="flex min-w-0 items-start gap-2.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-300">
                <Icon aria-hidden="true" className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-normal text-zinc-200">{e.text}</span>
                <span className="block whitespace-nowrap text-xs font-normal text-zinc-400">{formatDate(e.iso)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
