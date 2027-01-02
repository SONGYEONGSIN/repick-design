import Image from "next/image";
import { CalendarClock, Mail, Truck } from "lucide-react";
import type { Sku } from "./data";
import { formatDate, units, vendorOf } from "./data";
import { Card } from "./ui";

export default function VendorPanel({ sku }: { sku: Sku }) {
  const vendor = vendorOf(sku);

  return (
    <Card className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-zinc-50">Vendor & reorder</h3>

      <div className="flex min-w-0 items-center gap-2.5">
        <Image
          src={`https://images.unsplash.com/photo-${vendor.photoId}?q=80&w=96&auto=format&fit=crop`}
          alt={`Portrait of ${vendor.contactName}`}
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="block w-full truncate text-sm font-medium text-zinc-100">{vendor.name}</span>
          <span className="block w-full truncate text-xs font-normal text-zinc-400">{vendor.category}</span>
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm">
        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Contact</dt>
          <dd className="mt-0.5 flex min-w-0 items-center gap-1.5 font-normal text-zinc-200">
            <Mail aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
            <span className="block min-w-0 truncate">{vendor.contactEmail}</span>
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Lead time</dt>
          <dd className="mt-0.5 flex min-w-0 items-center gap-1.5 font-normal tabular-nums text-zinc-200">
            <Truck aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
            {vendor.leadTimeDays} days
          </dd>
        </div>
      </dl>

      {sku.openPO ? (
        <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-rose-400/30 border-dashed bg-rose-400/10 px-3 py-2.5">
          <CalendarClock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-rose-300" />
          <p className="min-w-0 text-sm font-normal text-zinc-200">
            <span className="font-medium text-rose-300">{sku.openPO.poNumber}</span> for {units(sku.openPO.qty)} units, created{" "}
            {formatDate(sku.openPO.createdIso)}, due {formatDate(sku.openPO.etaIso)}.
          </p>
        </div>
      ) : (
        <p className="text-sm font-normal text-zinc-400">No open purchase order for this SKU right now.</p>
      )}
    </Card>
  );
}
