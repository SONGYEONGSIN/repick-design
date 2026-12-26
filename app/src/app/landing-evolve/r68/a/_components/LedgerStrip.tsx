import type { PoolStats } from "../data";

interface LedgerStripProps {
  stats: PoolStats;
  query: string;
}

/**
 * A receipt-style metrics band instead of a corner ghost numeral or a brand/category row — the
 * page's meta-strip is a row of mono-set stat cells that read the live `PoolStats`, not a static
 * label bar. All four cells move together whenever the query changes.
 */
export function LedgerStrip({ stats, query }: LedgerStripProps) {
  const cells = [
    { label: "Search", value: query.trim().length > 0 ? `“${query.trim()}”` : "—", mono: false },
    { label: "Matches", value: `${stats.qualifiedCount} / ${stats.total}`, mono: true },
    { label: "Avg fit", value: `${stats.avgMatch}%`, mono: true },
    { label: "Verified", value: `${stats.verifiedShareQualified}%`, mono: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-4">
      {cells.map((cell) => (
        <div key={cell.label} className="min-w-0 bg-[#0B0B0F] px-4 py-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">{cell.label}</p>
          <p
            className={
              "mt-1 truncate text-[14px] font-semibold tracking-[0.12em] text-white " +
              (cell.mono ? "font-mono" : "")
            }
            title={cell.value}
          >
            {cell.value}
          </p>
        </div>
      ))}
    </div>
  );
}
