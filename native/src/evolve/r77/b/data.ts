// native/src/evolve/r77/b/data.ts
//
// Deterministic dummy data + pricing math for the Seller Multi-Currency
// Pricing Preview screen. The seller's actual listed price never changes
// here — this module only computes how that one USD price would be
// CONVERTED and ROUNDED for display to buyers browsing in another
// currency, and lets the seller override that rounding per currency.
//
// Every exchange rate and rounding constant below is a fixed preview-only
// value, picked once and never recomputed at runtime. No Math.random,
// Date.now, or no-arg `new Date()` anywhere in this module.

export type TargetCurrencyCode = "EUR" | "GBP" | "CAD" | "JPY" | "KRW";

export interface TargetCurrencyProfile {
  code: TargetCurrencyCode;
  label: string;
  /** Fixed USD -> this-currency preview rate. Not a live market rate. */
  rateFromUsd: number;
  /** Digits printed after the decimal point for this currency. JPY and KRW
   * have no minor unit, so they print as whole-number amounts. */
  minorDigits: 0 | 2;
  /** The seller's default "nice" rounding step for the computed display
   * price, before any seller override. Coarser for the zero-decimal
   * currencies, since a "nice" yen or won price is never fractional. */
  defaultRoundStep: number;
  /** Two alternate rounding steps offered as override presets, deliberately
   * distinct from defaultRoundStep so picking one always changes the row. */
  altRoundSteps: [number, number];
}

export const BASE_CURRENCY_CODE = "USD" as const;

export const SELLER_LISTING = {
  id: "ls_7741",
  title: "Vintage Leather Field Jacket, Size M",
  // The seller's real, unaffected listed price.
  basePriceUsd: 128,
};

export const TARGET_CURRENCY_PROFILES: TargetCurrencyProfile[] = [
  {
    code: "EUR",
    label: "Euro",
    rateFromUsd: 0.93,
    minorDigits: 2,
    defaultRoundStep: 1,
    altRoundSteps: [5, 10],
  },
  {
    code: "GBP",
    label: "British Pound",
    rateFromUsd: 0.79,
    minorDigits: 2,
    defaultRoundStep: 1,
    altRoundSteps: [5, 10],
  },
  {
    code: "CAD",
    label: "Canadian Dollar",
    rateFromUsd: 1.37,
    minorDigits: 2,
    defaultRoundStep: 1,
    altRoundSteps: [5, 10],
  },
  {
    code: "JPY",
    label: "Japanese Yen",
    rateFromUsd: 149.5,
    minorDigits: 0,
    defaultRoundStep: 100,
    altRoundSteps: [500, 1000],
  },
  {
    code: "KRW",
    label: "South Korean Won",
    rateFromUsd: 1378.4,
    minorDigits: 0,
    defaultRoundStep: 1000,
    altRoundSteps: [5000, 10000],
  },
];

export const CURRENCY_PROFILE_BY_CODE: Record<TargetCurrencyCode, TargetCurrencyProfile> =
  TARGET_CURRENCY_PROFILES.reduce(
    (map, profile) => ({ ...map, [profile.code]: profile }),
    {} as Record<TargetCurrencyCode, TargetCurrencyProfile>
  );

/**
 * Overrides the seller already saved in an earlier session, so the screen
 * opens with one currency already customized AND NOT dirty — proof that a
 * saved override and a pending (dirty) override are visibly different
 * states, not the same badge.
 */
export const OPENING_SAVED_OVERRIDES: Partial<Record<TargetCurrencyCode, number>> = {
  JPY: 19000,
};

// --- pricing math ------------------------------------------------------

/** Raw, unrounded conversion of the seller's USD price at this screen's
 * fixed preview rate — never shown to the seller directly, only as the
 * basis for `niceDefaultFor`. */
export function convertRaw(basePriceUsd: number, rateFromUsd: number): number {
  return basePriceUsd * rateFromUsd;
}

/** Rounds a raw converted amount to a currency's display step. */
export function roundToStep(rawAmount: number, step: number): number {
  return Math.round(rawAmount / step) * step;
}

/** This row's computed default display price — raw conversion, rounded to
 * that currency's nice step. This is the baseline an override is judged
 * "away from" for dirty-state purposes. */
export function niceDefaultFor(profile: TargetCurrencyProfile): number {
  const raw = convertRaw(SELLER_LISTING.basePriceUsd, profile.rateFromUsd);
  return roundToStep(raw, profile.defaultRoundStep);
}

/** A charm-pricing alternative to the plain nice default: the next step
 * boundary, nudged just under it (…99 / …900) — a second deliberate preset,
 * not merely a smaller rounding step. */
export function charmPriceFor(profile: TargetCurrencyProfile): number {
  const nice = niceDefaultFor(profile);
  const nudge = profile.minorDigits === 0 ? profile.defaultRoundStep / 10 : 0.01;
  return Math.max(nudge, nice - nudge);
}

/** Hand-rolled thousands grouping (no Intl / .toLocaleString, so formatting
 * stays identical across Hermes versions and environments). */
export function groupThousands(amount: number, minorDigits: 0 | 2): string {
  const sign = amount < 0 ? "-" : "";
  const fixedString = Math.abs(amount).toFixed(minorDigits);
  const [wholeDigits, fractionDigits] = fixedString.split(".");
  let grouped = "";
  for (let i = 0; i < wholeDigits.length; i++) {
    if (i > 0 && (wholeDigits.length - i) % 3 === 0) grouped += ",";
    grouped += wholeDigits[i];
  }
  return `${sign}${grouped}${fractionDigits ? `.${fractionDigits}` : ""}`;
}

/** Every currency prints as a latin code + grouped digits (never a ₩/¥
 * glyph) — a deliberate, consistent mitigation of the ₩ / digit collision
 * noted in native/GENERATION.md §1, applied the same way to every row so
 * the currency prefix style never changes mid-list. */
export function formatCurrencyAmount(amount: number, profile: TargetCurrencyProfile): string {
  return `${profile.code} ${groupThousands(amount, profile.minorDigits)}`;
}

export function formatBaseUsd(amount: number): string {
  return `USD ${groupThousands(amount, 2)}`;
}
