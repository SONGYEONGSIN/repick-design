"use client";

import Image from "next/image";
import { AlertTriangle, Calendar, Hash } from "lucide-react";
import {
  REPORTS,
  SUBMITTER_SPEND,
  categorySubtotals,
  fmtDate,
  fmtDateShort,
  reportEmployee,
  reportTotal,
  severityFromScore,
  usd,
  type Report,
} from "./data";
import { Card, SeverityBadge, StatusPill, severityClass } from "./ui";
import TrendChart from "./TrendChart";
import SpendBoxPlot from "./SpendBoxPlot";

export default function DetailPane({ selectedId }: { selectedId: string }) {
  const report: Report = REPORTS.find((r) => r.id === selectedId) ?? REPORTS[0];
  const employee = reportEmployee(report);
  const severity = severityFromScore(report.riskScore);
  const sevClass = severityClass(severity);
  const total = reportTotal(report);
  const subtotals = categorySubtotals(report);
  const submitterStats = SUBMITTER_SPEND[employee.id];

  return (
    <div className="h-full min-w-0 overflow-y-auto">
      <div className="mx-auto flex max-w-[1400px] min-w-0 flex-col gap-4 p-4 sm:p-6">
        {/* Header */}
        <Card as="section" aria-labelledby="report-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <Image
                src={`https://images.unsplash.com/photo-${employee.photoId}?q=80&w=160&auto=format&fit=crop`}
                alt={`Portrait of ${employee.name}`}
                width={52}
                height={52}
                className="size-13 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0">
                <h2 id="report-heading" className="truncate text-lg font-semibold text-zinc-50">
                  {employee.name}
                </h2>
                <p className="truncate text-sm font-normal text-zinc-400">
                  {employee.role} &middot; {employee.department}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={severity} />
                  <StatusPill label={report.status} />
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Total claimed</p>
              <p style={{ fontFamily: "var(--font-display-mono)" }} className="text-3xl font-semibold tabular-nums text-zinc-50">
                {usd(total)}
              </p>
              <p className="mt-0.5 text-xs font-normal tabular-nums text-zinc-400">Risk score {report.riskScore}/100</p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <Hash aria-hidden="true" className="size-3 shrink-0" /> Report ID
              </dt>
              <dd className="mt-0.5 truncate font-mono text-sm font-normal text-zinc-200">{report.id}</dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <Calendar aria-hidden="true" className="size-3 shrink-0" /> Submitted
              </dt>
              <dd className="mt-0.5 truncate text-sm font-normal tabular-nums text-zinc-200">{fmtDate(report.submitted)}</dd>
            </div>
            <div className="min-w-0 sm:col-span-1 col-span-2">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Risk score</dt>
              <dd className="mt-1.5">
                <div role="img" aria-label={`Risk score ${report.riskScore} of 100`} className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${sevClass.dot}`} style={{ width: `${Math.min(100, report.riskScore)}%` }} />
                </div>
              </dd>
            </div>
          </dl>

          {report.violations.length > 0 && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <h3 className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Violations detected &middot; {report.violations.length}
              </h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {report.violations.map((v) => (
                  <li key={v} className="min-w-0">
                    <span className={`flex max-w-full items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-normal ${sevClass.text} ${sevClass.bg} ${sevClass.border}`}>
                      <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />
                      <span className="truncate">{v}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {/* Line items + metadata, explicit 12-col grid (8/4) */}
        <div className="grid grid-cols-12 gap-4">
          <Card as="section" aria-labelledby="line-items-heading" padded={false} className="col-span-12 min-w-0 lg:col-span-8">
            <h3 id="line-items-heading" className="px-4 pt-4 text-sm font-semibold text-zinc-50 sm:px-5">
              Line items
            </h3>
            <div className="mt-2 max-h-[420px] min-w-0 overflow-y-auto px-4 pb-4 sm:px-5">
              <table className="w-full table-fixed border-collapse text-sm">
                <colgroup>
                  <col style={{ width: "51%" }} />
                  <col style={{ width: "22%" }} />
                  <col style={{ width: "27%" }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-white/10">
                    <th scope="col" className="py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">Description</th>
                    <th scope="col" className="py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">Date</th>
                    <th scope="col" className="py-2 text-right text-[11px] font-medium uppercase tracking-wide text-zinc-400">Amount</th>
                  </tr>
                </thead>
                {subtotals.map(({ category, amount }) => {
                  const items = report.lineItems.filter((it) => it.category === category);
                  return (
                    <tbody key={category} className="border-b border-white/5">
                      <tr>
                        <th scope="rowgroup" colSpan={3} className="pt-3 pb-1 text-left text-[11px] font-medium uppercase tracking-wide text-cyan-400">
                          {category}
                        </th>
                      </tr>
                      {items.map((item, idx) => (
                        <tr key={`${category}-${idx}`} className="align-top">
                          <td className="min-w-0 py-1.5 pr-2">
                            <span className="block w-full truncate text-sm font-normal text-zinc-200">{item.description}</span>
                            {item.flag && (
                              <span className="mt-0.5 flex items-center gap-1 text-xs font-normal text-amber-300">
                                <AlertTriangle aria-hidden="true" className="size-3 shrink-0" />
                                <span className="truncate">{item.flag}</span>
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap py-1.5 pr-2 text-sm font-normal tabular-nums text-zinc-400">{fmtDateShort(item.date)}</td>
                          <td className="whitespace-nowrap py-1.5 text-right text-sm font-normal tabular-nums text-zinc-200">{usd(item.amount)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={2} className="py-1.5 pr-2 text-right text-xs font-medium uppercase tracking-wide text-zinc-400">
                          {category} subtotal
                        </td>
                        <td className="whitespace-nowrap py-1.5 text-right text-xs font-medium tabular-nums text-zinc-300">{usd(amount)}</td>
                      </tr>
                    </tbody>
                  );
                })}
                <tfoot>
                  <tr className="border-t-2 border-white/15">
                    <td colSpan={2} className="py-2.5 pr-2 text-right text-sm font-semibold text-zinc-100">
                      Total claimed
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right text-sm font-semibold tabular-nums text-zinc-50">{usd(total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>

          <Card as="section" aria-labelledby="meta-heading" className="col-span-12 min-w-0 lg:col-span-4">
            <h3 id="meta-heading" className="text-sm font-semibold text-zinc-50">
              Review notes
            </h3>
            <p className="mt-2 text-sm font-normal text-zinc-400">
              {employee.name.split(" ")[0]} has submitted {report.lineItems.length} line item{report.lineItems.length === 1 ? "" : "s"} on this
              report, {report.violations.length} of which triggered an automated flag rule. Status is currently{" "}
              <span className="font-medium text-zinc-200">{report.status.toLowerCase()}</span>.
            </p>
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Category breakdown</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {subtotals
                  .slice()
                  .sort((a, b) => b.amount - a.amount)
                  .map(({ category, amount }) => (
                    <li key={category} className="flex min-w-0 items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-normal text-zinc-300">{category}</span>
                      <span className="shrink-0 whitespace-nowrap font-normal tabular-nums text-zinc-400">{usd(amount)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </Card>
        </div>

        <TrendChart employee={employee} />
        <SpendBoxPlot submitterName={employee.name} submitter={submitterStats} department={employee.department} />
      </div>
    </div>
  );
}
