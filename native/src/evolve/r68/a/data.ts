// native/src/evolve/r68/a/data.ts — auto-native-r68 candidate a.
//
// Trade-In Quote Counter-Offer: deterministic dummy data + pure helpers only.
// No Math.random, no Date.now(), no bare `new Date()` — every "live" value the screen shows is a
// pure function of plain numbers, recomputed fresh on every render, never cached in an effect.

export const ITEM = {
  title: "Sony WH-1000XM4 Wireless Headphones",
  brand: "Sony",
  categoryLabel: "Electronics · Audio",
  conditionLabel: "Good — light wear, original case included",
} as const;

export const QUOTE = {
  referenceId: "TQ-48831",
  amountUsd: 142,
  computedAtLabel: "Computed Dec 5, 10:02 AM",
  expiresLabel: "Expires in 22 hours",
} as const;

// Policy bound for the counter-offer control. Repick will not consider a "counter" at or below
// its own quote (that is just the quote), nor more than ~18% above it. Both ends are plain
// arithmetic on a single fixed number, not independent magic literals, so the relationship
// between them stays visible in the source rather than hidden in two unrelated constants.
export const BOUND = {
  minUsd: QUOTE.amountUsd,
  maxUsd: Math.round(QUOTE.amountUsd * 1.18),
} as const;

export const STEP_USD = 2;

export function clampCounterUsd(amountUsd: number): number {
  return Math.min(BOUND.maxUsd, Math.max(BOUND.minUsd, amountUsd));
}

export function formatUsd(amountUsd: number): string {
  return `$${Math.round(amountUsd).toLocaleString("en-US")}`;
}

// Where the current counter sits between the floor (the quote itself) and the policy ceiling,
// as a 0..1 fraction. Pure arithmetic — used to position the rail fill/thumb.
export function fractionOfRange(amountUsd: number): number {
  const span = BOUND.maxUsd - BOUND.minUsd;
  if (span <= 0) return 0;
  const over = Math.max(0, amountUsd - BOUND.minUsd);
  return Math.min(1, over / span);
}

export type FitTone = "success" | "warning" | "danger";

export type Fit = {
  pct: number;
  label: string;
  tone: FitTone;
  note: string;
};

// Acceptance-likelihood estimate: a deterministic read of where the proposed amount falls inside
// [minUsd, maxUsd]. 100% right at the quote itself (that is Repick's own number — it always
// clears), sliding down toward a floor near the policy ceiling. A modelled estimate the screen
// shows the shopper, not a live backend round trip.
export function computeFit(amountUsd: number): Fit {
  const fraction = fractionOfRange(amountUsd);
  const pct = Math.round(100 - fraction * 72); // 100 at the quote, 28 at the policy ceiling

  if (pct >= 70) {
    return {
      pct,
      label: "Likely to be accepted",
      tone: "success",
      note: "Close enough to Repick's own quote that counter-offers at this level usually clear automatic review.",
    };
  }
  if (pct >= 40) {
    return {
      pct,
      label: "Possible, needs review",
      tone: "warning",
      note: "This lands in manual review instead of automatic approval — some counters at this level are accepted, some aren't.",
    };
  }
  return {
    pct,
    label: "Unlikely to be accepted",
    tone: "danger",
    note: "Close to the policy ceiling — Repick accepts counters this high only rarely, for items with unusually strong demand.",
  };
}
