"use client";

import { ArrowLeft, CalendarClock, CreditCard, Package, Timer, Mail, Phone, MapPin } from "lucide-react";
import { currencyFormat, percentFormat, initials, type Vendor } from "./data";
import { Card, DefinitionRow, InitialMark, VendorStatusBadge } from "./ui";
import { QualityChart } from "./QualityChart";
import { ShipmentsTable } from "./ShipmentsTable";

/**
 * The detail pane receives a fully-resolved Vendor object — and only this component does. The
 * chart below it and the shipments table each keep their own local state (hover index, sort key);
 * neither is threaded with the rail's selection id.
 */
export function DetailPane({ vendor, onBack, className = "" }: { vendor: Vendor; onBack: () => void; className?: string }) {
  return (
    <div className={`${className} min-w-0 flex-1 flex-col overflow-y-auto`}>
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to vendors
        </button>

        <div
          key={vendor.id}
          className="motion-safe:[animation:rise_0.3s_ease-out] motion-reduce:[animation:none] flex flex-wrap items-start justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <InitialMark name={vendor.name} text={initials(vendor.name)} tone="accent" className="h-12 w-12 text-base" />
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-50">{vendor.name}</h2>
              <p className="text-sm text-zinc-400">{vendor.category}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {vendor.location}
              </p>
            </div>
          </div>
          <VendorStatusBadge status={vendor.status} />
        </div>

        <div key={`${vendor.id}-grid`} className="motion-safe:[animation:rise_0.35s_ease-out] motion-reduce:[animation:none] mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Card className="min-w-0 p-4 lg:col-span-3">
            <h3 className="mb-1 text-sm font-semibold text-zinc-50">Lot quality history</h3>
            <p className="mb-3 text-xs text-zinc-400">
              Graded on intake across every received lot; always shown as of the most recent shipment.
            </p>
            <QualityChart vendor={vendor} />
          </Card>

          <Card className="min-w-0 p-4 lg:col-span-2">
            <h3 className="mb-2 text-sm font-semibold text-zinc-50">Contract terms</h3>
            <dl className="divide-y divide-white/5">
              <DefinitionRow
                term="Payment terms"
                value={vendor.paymentTerms}
                icon={<CreditCard className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              />
              <DefinitionRow
                term="Annual contract value"
                value={currencyFormat.format(vendor.contractValue)}
                icon={<CreditCard className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              />
              <DefinitionRow
                term="Renewal date"
                value={`${vendor.renewalDate} (${vendor.daysToRenewal >= 0 ? `${vendor.daysToRenewal}d` : `${Math.abs(vendor.daysToRenewal)}d over`})`}
                icon={<CalendarClock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              />
              <DefinitionRow
                term="Minimum lot size"
                value={`${vendor.minLotSize.toLocaleString("en-US")} units`}
                icon={<Package className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              />
              <DefinitionRow
                term="Lead time"
                value={`${vendor.leadTimeDays} days`}
                icon={<Timer className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />}
              />
              <DefinitionRow term="On-time delivery rate" value={percentFormat.format(vendor.onTimeRate)} />
            </dl>
          </Card>
        </div>

        <Card className="mt-4 p-4">
          <h3 className="mb-3 text-sm font-semibold text-zinc-50">Recent shipments</h3>
          <ShipmentsTable vendor={vendor} />
        </Card>

        <Card className="mt-4 p-4">
          <h3 className="mb-3 text-sm font-semibold text-zinc-50">Primary contact</h3>
          <div className="flex flex-wrap items-center gap-4">
            <InitialMark name={vendor.contact.name} text={initials(vendor.contact.name)} className="h-10 w-10 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{vendor.contact.name}</p>
              <p className="truncate text-xs text-zinc-400">{vendor.contact.role}</p>
            </div>
            <a
              href={`mailto:${vendor.contact.email}`}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {vendor.contact.email}
            </a>
            <a
              href={`tel:${vendor.contact.phone.replace(/\s+/g, "")}`}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {vendor.contact.phone}
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
