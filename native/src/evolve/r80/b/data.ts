// native/src/evolve/r80/b/data.ts
//
// Deterministic dummy data + money/countdown formatting for the Buyer FX
// Rate-Lock Checkout screen.
//
// Differs from native/src/evolve/r77/b (SellerMultiCurrencyPricingPreviewScreen):
// that screen is SELLER-side and previews ONE listing's price rounded into
// SEVERAL currencies at once, with no buyer, no countdown, and no lock or
// checkout mechanic at all. This module backs a BUYER-side screen with
// exactly ONE currency pair (the seller's listing currency converted into
// the buyer's checkout currency) at one fixed rate, held for one
// time-bounded lock window that can expire.
//
// Every number below (rate, duration, price) is a fixed constant decided
// once at module load from other fixed constants — never from Math.random,
// Date.now, or a no-arg `new Date()`. The on-screen countdown ticks via a
// setInterval in the screen component (a UI mechanism only); the lock
// window length and the rate it was computed at never move.

export const CROSS_BORDER_LISTING = {
  id: "ls_9204",
  title: "Handwoven Wool Throw Blanket",
  sellerCountry: "Germany",
  sellerCurrencyCode: "EUR" as const,
  originalPriceSellerCurrency: 245.0,
};

export const BUYER_CURRENCY_CODE = "USD" as const;

/** Fixed lock-quote conversion rate: 1 unit of the seller's currency buys
 * this many units of the buyer's currency. A preview/lock rate picked once
 * for this screen — not a live market rate. */
export const LOCKED_FX_RATE_SELLER_TO_BUYER = 1.07;

/** Total length of one rate-lock window, in whole seconds. A fixed constant
 * — never derived from wall-clock time. */
export const LOCK_WINDOW_SECONDS = 150;

/** Remaining-seconds threshold below which the active lock switches from
 * its neutral tone to an "about to expire" warning tone. */
export const LOCK_EXPIRING_SOON_THRESHOLD_SECONDS = 30;

/** Converts a seller-currency amount into the buyer's currency at this
 * screen's fixed lock rate, rounded to whole cents. */
export function convertToBuyerCurrency(sellerAmount: number, rate: number): number {
  return Math.round(sellerAmount * rate * 100) / 100;
}

/** The buyer's locked checkout price, computed once from fixed constants. */
export const LOCKED_BUYER_PRICE = convertToBuyerCurrency(
  CROSS_BORDER_LISTING.originalPriceSellerCurrency,
  LOCKED_FX_RATE_SELLER_TO_BUYER
);

/** Hand-rolled thousands/decimal grouping for money display (no Intl /
 * .toLocaleString — Hermes Intl support is historically inconsistent). */
export function groupMoneyDigits(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const fixedString = Math.abs(amount).toFixed(2);
  const [wholePart, centsPart] = fixedString.split(".");
  let grouped = "";
  for (let i = 0; i < wholePart.length; i++) {
    if (i > 0 && (wholePart.length - i) % 3 === 0) grouped += ",";
    grouped += wholePart[i];
  }
  return `${sign}${grouped}.${centsPart}`;
}

/** Every currency prints as a latin code + grouped digits (consistent with
 * the ₩-glyph caution in native/GENERATION.md §1 — no currency symbol glyph
 * anywhere on this screen, so the collision risk never comes up here). */
export function formatSellerCurrency(amount: number): string {
  return `${CROSS_BORDER_LISTING.sellerCurrencyCode} ${groupMoneyDigits(amount)}`;
}

export function formatBuyerCurrency(amount: number): string {
  return `${BUYER_CURRENCY_CODE} ${groupMoneyDigits(amount)}`;
}

/** mm:ss countdown text for the remaining-lock-time display. */
export function formatLockCountdown(remainingSeconds: number): string {
  const clamped = Math.max(0, remainingSeconds);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  const paddedSeconds = seconds < 10 ? `0${seconds}` : String(seconds);
  return `${minutes}:${paddedSeconds}`;
}

/** Spoken-friendly version of the same countdown, for accessibilityLabel —
 * avoids a screen reader sounding out "two colon fifteen". */
export function formatLockCountdownAccessible(remainingSeconds: number): string {
  const clamped = Math.max(0, remainingSeconds);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  const minutePhrase = minutes === 1 ? "1 minute" : `${minutes} minutes`;
  const secondPhrase = seconds === 1 ? "1 second" : `${seconds} seconds`;
  return minutes === 0 ? `${secondPhrase} remaining` : `${minutePhrase} ${secondPhrase} remaining`;
}
