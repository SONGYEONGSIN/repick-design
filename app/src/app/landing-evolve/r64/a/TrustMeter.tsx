"use client";

import { ShieldCheck } from "lucide-react";
import { CHECKPOINTS, MAX_SCORE, PRODUCTS } from "./data";
import { qualifiedCount, scoreTier } from "./model";
import { ACCENT, ACCENT_TINT, BORDER, CAPTION, FG, MUTED, STAT_LABEL, SURFACE_RAISED } from "./tokens";

interface TrustMeterProps {
  score: number;
  revealedCount: number;
}

/**
 * The live tally: a 5-segment bar (one segment per checkpoint, lit by COUNT revealed — never by
 * which specific ids, since the mechanic is order-independent), the numeric score, and the one
 * line that makes the mechanic's real effect legible: how many of the five listings below
 * currently qualify for buyer protection at this exact score. Every number here comes straight
 * from model.ts, called with the live score — nothing here is a separate, hand-set copy.
 */
export function TrustMeter({ score, revealedCount }: TrustMeterProps) {
  const tier = scoreTier(score);
  const qualified = qualifiedCount(PRODUCTS, score);

  return (
    <div className="rounded-2xl p-5" style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE_RAISED }}>
      <p className={CAPTION} style={{ color: MUTED }}>
        Live trust score
      </p>

      <p className="mt-2 text-4xl font-extrabold tabular-nums leading-none" style={{ color: FG }}>
        {score}
        <span className="text-base font-semibold" style={{ color: MUTED }}>
          /{MAX_SCORE}
        </span>
      </p>

      <p className="mt-1.5 text-[13px] font-semibold" style={{ color: ACCENT_TINT }}>
        {tier.label}
      </p>
      <p className="mt-1 text-[12.5px] font-normal leading-[1.5]" style={{ color: MUTED }}>
        {tier.description}
      </p>

      <div className="mt-4 flex gap-1.5" role="img" aria-label={`${revealedCount} of ${CHECKPOINTS.length} checks open`}>
        {CHECKPOINTS.map((cp, i) => (
          <span
            key={cp.id}
            aria-hidden="true"
            className="h-2 flex-1 rounded-full"
            style={{ backgroundColor: i < revealedCount ? ACCENT : BORDER }}
          />
        ))}
      </div>
      <p className={`mt-1.5 ${STAT_LABEL}`} style={{ color: MUTED }}>
        {revealedCount} of {CHECKPOINTS.length} checks open
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2.5" style={{ border: `1px solid ${BORDER}` }}>
        <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: ACCENT_TINT }} aria-hidden="true" />
        <p className="text-[13px] font-semibold leading-[1.4]" style={{ color: FG }}>
          <span className="tabular-nums" style={{ color: ACCENT_TINT }}>
            {qualified} of {PRODUCTS.length}
          </span>{" "}
          listings qualify for buyer protection right now
        </p>
      </div>
    </div>
  );
}
