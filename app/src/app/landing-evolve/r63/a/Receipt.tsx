"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Receipt as ReceiptIcon } from "lucide-react";
import { formatUSD, type Invoice } from "./data";
import { COLOR } from "./theme";

/**
 * The hero's live proof surface: a printed-receipt-style document. Each line only exists while
 * its stepper count is above 0 — `AnimatePresence` animates it in/out with `opacity` + a small
 * `y` transform only (per the route's "transform/opacity only" rule), and `MotionConfig
 * reducedMotion="user"` (set once in LandingShell) collapses that to an instant cut for anyone
 * who prefers reduced motion. The subtotal, discount line, and total all read straight off the
 * single `invoice` object computed in LandingShell — nothing here is independently calculated.
 */
export function Receipt({ invoice }: { invoice: Invoice }) {
  return (
    <div
      className="min-w-0 rounded-xl p-3"
      style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
    >
      <div className="flex min-w-0 items-center gap-2 border-b pb-2" style={{ borderColor: COLOR.border }}>
        <ReceiptIcon size={14} aria-hidden="true" style={{ color: COLOR.accentText }} />
        <p className="text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.16em", fontWeight: 600 }}>
          YOUR ITEMIZED INVOICE
        </p>
      </div>

      <div className="mt-2.5 flex min-w-0 items-baseline justify-between gap-2 text-[12.5px]">
        <span className="min-w-0 truncate" style={{ color: COLOR.fgSoft }}>
          {invoice.body.title}
        </span>
        <span className="shrink-0 tabular-nums" style={{ color: COLOR.fgSoft }}>
          {formatUSD(invoice.body.price)}
        </span>
      </div>
      <p className="mt-0.5 truncate text-[11px] tabular-nums" style={{ color: COLOR.muted }}>
        {invoice.body.grade} · {invoice.body.verifiedLabel} · {invoice.body.matchPct}% match
      </p>

      <ul className="min-w-0 list-none">
        <AnimatePresence initial={false}>
          {invoice.lines.map((line) => (
            <motion.li
              key={line.key}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex min-w-0 items-baseline justify-between gap-2 py-1 text-[12.5px]"
            >
              <span className="min-w-0 truncate" style={{ color: COLOR.fgSoft }}>
                {line.label}
                {line.qty > 1 ? <span className="tabular-nums"> ×{line.qty}</span> : null}
              </span>
              <span className="shrink-0 tabular-nums" style={{ color: COLOR.fgSoft }}>
                {formatUSD(line.lineTotal)}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="mt-2 flex min-w-0 items-baseline justify-between gap-2 border-t pt-2 text-[12.5px]" style={{ borderColor: COLOR.border }}>
        <span style={{ color: COLOR.muted }}>Subtotal</span>
        <span className="tabular-nums" style={{ color: COLOR.muted }}>
          {formatUSD(invoice.preDiscountTotal)}
        </span>
      </div>

      <div className="flex min-w-0 items-baseline justify-between gap-2 py-1 text-[12.5px]">
        <span style={{ color: COLOR.accentText }}>
          Bundle discount <span className="tabular-nums">({invoice.discountPct}%)</span>
        </span>
        <span className="tabular-nums" style={{ color: COLOR.accentText }}>
          -{formatUSD(invoice.discountAmount)}
        </span>
      </div>

      <div className="mt-1 flex min-w-0 items-baseline justify-between gap-2 border-t pt-2" style={{ borderColor: COLOR.borderStrong }}>
        <span className="text-[13px]" style={{ color: COLOR.ink, fontWeight: 800 }}>
          Total
        </span>
        <span className="text-base tabular-nums" style={{ color: COLOR.ink, fontWeight: 800 }}>
          {formatUSD(invoice.finalTotal)}
        </span>
      </div>

      <p aria-live="polite" className="sr-only">
        Current total {formatUSD(invoice.finalTotal)}, after a {invoice.discountPct} percent bundle
        discount saving {formatUSD(invoice.discountAmount)} versus buying each item separately.
      </p>
    </div>
  );
}
