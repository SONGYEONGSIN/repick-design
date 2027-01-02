import { AlertTriangle, Boxes, ClipboardList, XCircle } from "lucide-react";
import { Card } from "./ui";
import { LOW_STOCK_COUNT, OPEN_PO_COUNT, STOCKOUT_COUNT, TOTAL_INVENTORY_VALUE_USD, TOTAL_SKUS, usdCompact } from "./data";

/**
 * Catalog-wide KPIs. These never read `pinnedSkuId` or any hover state — they are computed once
 * from the full SKU catalog and stay fixed no matter what a person pins or hovers below. This is
 * deliberate: it keeps the one genuine "selection" axis confined to the detail pane rather than
 * having a third surface quietly echo it.
 */
const KPIS = [
  { key: "total", label: "SKUs tracked", value: TOTAL_SKUS.toLocaleString("en-US"), icon: Boxes, tone: "text-zinc-100" },
  { key: "low", label: "Low stock", value: LOW_STOCK_COUNT.toLocaleString("en-US"), icon: AlertTriangle, tone: "text-amber-300" },
  { key: "stockout", label: "Stockouts", value: STOCKOUT_COUNT.toLocaleString("en-US"), icon: XCircle, tone: "text-red-300" },
  { key: "value", label: "Inventory value", value: usdCompact(TOTAL_INVENTORY_VALUE_USD), icon: ClipboardList, tone: "text-zinc-100" },
] as const;

export default function KpiStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {KPIS.map((k) => {
        const Icon = k.icon;
        return (
          <Card key={k.key} className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{k.label}</p>
              <Icon aria-hidden="true" className={`size-4 shrink-0 ${k.tone}`} />
            </div>
            <p className={`mt-2 text-2xl font-semibold tabular-nums ${k.tone}`}>{k.value}</p>
          </Card>
        );
      })}
      <p className="sr-only font-normal">{OPEN_PO_COUNT} SKUs currently have an open purchase order in flight.</p>
    </div>
  );
}
