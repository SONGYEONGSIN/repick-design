import { ArrowRight } from "lucide-react";
import { formatUSD, type Invoice } from "./data";
import { COLOR } from "./theme";

/**
 * Every figure here — body title, total, discount %, savings amount — is read off the SAME
 * `invoice` object (`computeInvoice(bodyKey, quantities)`) the hero's receipt and savings bar
 * read. There is no second, independently-typed copy of any of these numbers: reorder a
 * stepper up in the hero, scroll straight down here, and this card already reflects it.
 */
export function ClosingCTA({ invoice }: { invoice: Invoice }) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="cta-heading">
      <div className="mx-auto max-w-6xl">
        <div
          className="flex flex-col items-start gap-5 rounded-2xl p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-10"
          style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
        >
          <div className="min-w-0 max-w-[30.75rem]">
            <h2
              id="cta-heading"
              className="text-2xl lg:text-3xl"
              style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, fontWeight: 800, letterSpacing: "-0.02em" }}
            >
              Check out your bundle.
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Your {invoice.body.title} bundle currently totals{" "}
              <span className="tabular-nums" style={{ color: COLOR.ink, fontWeight: 600 }}>
                {formatUSD(invoice.finalTotal)}
              </span>{" "}
              — a{" "}
              <span className="tabular-nums" style={{ color: COLOR.accentText, fontWeight: 600 }}>
                {invoice.discountPct}% bundle discount
              </span>
              , saving{" "}
              <span className="tabular-nums" style={{ color: COLOR.ink, fontWeight: 600 }}>
                {formatUSD(invoice.discountAmount)}
              </span>{" "}
              versus buying each piece separately. Adjust a stepper above and this card updates with
              it.
            </p>
          </div>
          <a
            href="#bundle-builder"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: COLOR.accent, color: COLOR.inkOnAccent, fontWeight: 600, outlineColor: COLOR.accentText }}
          >
            Back to the bundle builder
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
