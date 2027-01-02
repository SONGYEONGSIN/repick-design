"use client";

import { useState } from "react";
import { Check, Download } from "lucide-react";
import { API_CALLS_LIMIT, API_CALLS_USED, INVOICES, PLAN_TIERS, SEAT_LIMIT, SEAT_TREND } from "../data";
import { Button, Card, SectionHeading, cx } from "../ui";

function receiptDataUrl(id: string, dateLabel: string, amount: number) {
  const text = `Kestrel — receipt ${id}\nDate: ${dateLabel}\nAmount: $${amount.toFixed(2)}\nStatus: Paid\nWorkspace: Acme Robotics\n`;
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
}

export function BillingSection({ seatsUsed }: { seatsUsed: number }) {
  const [compareOpen, setCompareOpen] = useState(false);
  const seatPct = Math.round((seatsUsed / SEAT_LIMIT) * 100);
  const apiPct = Math.round((API_CALLS_USED / API_CALLS_LIMIT) * 100);
  const sparkMax = Math.max(...SEAT_TREND);

  return (
    <div className="space-y-5">
      <Card>
        <SectionHeading
          title="Current plan"
          description="Renews on Dec 1, 2026."
          action={
            <Button size="sm" onClick={() => setCompareOpen((v) => !v)} aria-expanded={compareOpen}>
              {compareOpen ? "Hide plans" : "Compare plans"}
            </Button>
          }
        />
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-base font-semibold text-zinc-900">
                Growth plan
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">Current</span>
              </p>
              <p className="mt-1 text-sm text-zinc-500">Billed monthly · next invoice Dec 1, 2026</p>
            </div>
            <p className="text-2xl font-semibold tabular-nums text-zinc-900">
              $249<span className="text-sm font-normal text-zinc-500">/mo</span>
            </p>
          </div>

          <div
            className={cx(
              "grid grid-rows-[0fr] overflow-hidden transition-[grid-template-rows] duration-200 motion-reduce:transition-none",
              compareOpen && "grid-rows-[1fr]",
            )}
          >
            <div className="min-h-0">
              <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-3">
                {PLAN_TIERS.map((tier) => (
                  <div key={tier.name} className={cx("min-w-0 rounded-lg border p-3", tier.name === "Growth" ? "border-rose-200 bg-rose-50/40" : "border-zinc-200")}>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
                      {tier.name}
                      {tier.name === "Growth" ? <Check size={13} aria-hidden="true" className="text-rose-600" /> : null}
                    </p>
                    <p className="mt-0.5 text-sm tabular-nums text-zinc-700">${tier.price}/mo · {tier.seats} seats</p>
                    <p className="mt-1 text-xs text-zinc-500">{tier.blurb}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2">
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-zinc-700">Seats</span>
                <span className="tabular-nums text-zinc-600">
                  {seatsUsed} / {SEAT_LIMIT} used
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100" role="progressbar" aria-valuenow={seatPct} aria-valuemin={0} aria-valuemax={100} aria-label="Seats used">
                <div className="h-full rounded-full bg-rose-600" style={{ width: `${seatPct}%` }} />
              </div>
              <div className="mt-3 flex h-6 items-end gap-1" aria-hidden="true">
                {SEAT_TREND.map((v, i) => (
                  <div key={i} className="flex h-full w-4 flex-col justify-end rounded-sm bg-rose-100">
                    <div className="w-full rounded-sm bg-rose-500" style={{ height: `${Math.max((v / sparkMax) * 100, 15)}%` }} />
                  </div>
                ))}
              </div>
              <p className="sr-only">Active seats over the last 6 months: {SEAT_TREND.join(", ")}.</p>
              <p className="mt-1 text-xs text-zinc-500">6-month trend</p>
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-zinc-700">API calls</span>
                <span className="tabular-nums text-zinc-600">
                  {API_CALLS_USED.toLocaleString("en-US")} / {API_CALLS_LIMIT.toLocaleString("en-US")}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100" role="progressbar" aria-valuenow={apiPct} aria-valuemin={0} aria-valuemax={100} aria-label="API calls used">
                <div className="h-full rounded-full bg-zinc-700" style={{ width: `${apiPct}%` }} />
              </div>
              <p className="mt-2 text-xs text-zinc-500">{apiPct}% of this month&rsquo;s included quota</p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionHeading title="Invoices" description="Your last four billing periods." />
        <div className="px-1 pb-1 sm:px-2">
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup>
              <col className="w-[30%]" />
              <col className="w-[25%]" />
              <col className="w-[25%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead>
              <tr className="text-left text-xs font-medium text-zinc-500">
                <th scope="col" className="px-3 py-2 font-medium">
                  Invoice
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  Date
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  Amount
                </th>
                <th scope="col" className="px-2 py-2 text-right font-medium">
                  <span className="sr-only">Download</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => (
                <tr key={inv.id} className="border-t border-zinc-100">
                  <td className="min-w-0 px-3 py-2.5 font-medium text-zinc-900">
                    <span className="block truncate">{inv.id}</span>
                  </td>
                  <td className="min-w-0 px-2 py-2.5 text-zinc-600">
                    <span className="block truncate">{inv.dateLabel}</span>
                  </td>
                  <td className="min-w-0 px-2 py-2.5 tabular-nums text-zinc-900">${inv.amount.toFixed(2)}</td>
                  <td className="px-2 py-2.5 text-right">
                    <a
                      href={receiptDataUrl(inv.id, inv.dateLabel, inv.amount)}
                      download={`${inv.id}.txt`}
                      aria-label={`Download receipt for ${inv.id}`}
                      className={cx(
                        "inline-flex items-center gap-1 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600",
                      )}
                    >
                      <Download size={14} aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
