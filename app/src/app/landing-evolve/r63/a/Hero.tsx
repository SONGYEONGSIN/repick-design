"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { BodySelector } from "./BodySelector";
import { AddonSteppers } from "./AddonSteppers";
import { Receipt } from "./Receipt";
import { SavingsBar } from "./SavingsBar";
import { formatUSD, type AddonKey, type BodyKey, type Invoice, type Quantities } from "./data";
import { COLOR } from "./theme";

/**
 * Hero-fold notes:
 * - The entire bundle builder — body selector, five quantity steppers, the live itemized
 *   receipt, and the savings comparison bar — renders INSIDE this component. There is no
 *   separate "proof" section below the fold; this IS the proof.
 * - Mobile document order: wordmark/eyebrow -> h1 -> cited stat line -> builder device -> CTA.
 * - At `lg`, a 12-col grid places the narrative column (span 5) beside the denser builder
 *   column (span 7) via `col-start`/`row-start`, without duplicating any markup.
 * - The stat-line paragraph is capped at `max-w-[30.75rem]` (~492px): solved from the ~70
 *   char/line target at Pretendard's ~0.44em average Latin advance and a 16px body size —
 *   492.8px / (0.44 x 16px) ~= 70 characters/line. Full arithmetic in the candidate note.
 */
export function Hero({
  bodyKey,
  quantities,
  invoice,
  onBodyChange,
  onQtyChange,
}: {
  bodyKey: BodyKey;
  quantities: Quantities;
  invoice: Invoice;
  onBodyChange: (key: BodyKey) => void;
  onQtyChange: (key: AddonKey, qty: number) => void;
}) {
  return (
    <section className="relative px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pt-14 lg:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-5">
          {/* wordmark + eyebrow */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <p
              className="text-base"
              style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, fontWeight: 800, letterSpacing: "-0.02em" }}
            >
              repick
            </p>
            <p className="mt-1.5 text-[11px]" style={{ color: COLOR.accentText, letterSpacing: "0.28em", fontWeight: 600 }}>
              BUNDLE, PRICED LIVE
            </p>
          </div>

          {/* h1 — mobile and lg clamp values split so the mobile scale never overflows 375px */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <h1
              className="text-[clamp(2rem,1.86rem+0.45vw,2.3rem)] lg:text-[clamp(2.5rem,0.8rem+2.7vw,3.4rem)]"
              style={{
                fontFamily: "var(--font-display-grotesk)",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
                color: COLOR.ink,
              }}
            >
              Add a part.
              <br />
              The invoice moves.
            </h1>
          </div>

          {/* cited stat line — reads straight off `invoice`, computed once in LandingShell */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-3">
            <p className="max-w-[30.75rem] text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Start from the {invoice.body.title} at{" "}
              <span className="tabular-nums" style={{ color: COLOR.ink, fontWeight: 600 }}>
                {formatUSD(invoice.body.price)}
              </span>
              . Add parts on the right — your itemized total is already{" "}
              <span className="tabular-nums" style={{ color: COLOR.ink, fontWeight: 600 }}>
                {formatUSD(invoice.finalTotal)}
              </span>
              , saving{" "}
              <span className="tabular-nums" style={{ color: COLOR.accentText, fontWeight: 600 }}>
                {formatUSD(invoice.discountAmount)} ({invoice.discountPct}%)
              </span>{" "}
              versus buying each piece on its own.
            </p>
          </div>

          {/* CTA */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-4">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: COLOR.accent, color: COLOR.inkOnAccent, fontWeight: 600, outlineColor: COLOR.accentText }}
            >
              Browse verified listings
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          {/* builder device */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-4">
            <div
              id="bundle-builder"
              className="min-w-0 rounded-2xl p-2.5 lg:p-4"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <div className="flex min-w-0 items-baseline justify-between gap-2 px-0.5">
                <p className="text-[10px] lg:text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.28em", fontWeight: 600 }}>
                  BUILD YOUR BUNDLE
                </p>
                <p className="hidden shrink-0 items-center gap-1 text-[11px] lg:flex" style={{ color: COLOR.muted }}>
                  <Sparkles size={12} aria-hidden="true" style={{ color: COLOR.accentText }} />
                  Recalculates as you build
                </p>
              </div>

              <div className="mt-2.5">
                <BodySelector value={bodyKey} onChange={onBodyChange} />
              </div>

              <div className="mt-2.5">
                <AddonSteppers quantities={quantities} onChange={onQtyChange} />
              </div>

              <div className="mt-2.5">
                <Receipt invoice={invoice} />
              </div>

              <div className="mt-2.5">
                <SavingsBar invoice={invoice} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
