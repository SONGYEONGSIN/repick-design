// native/src/evolve/r79/c/data.ts
//
// Deterministic dummy data for "Convert to a Business Seller Account" — an
// individual seller account upgrades to a business/professional tier.
// No Math.random / Date.now / bare `new Date()` anywhere in this module.

export type BusinessTypeKey =
  | "sole_proprietorship"
  | "llc"
  | "corporation"
  | "partnership";

export interface BusinessTypeOption {
  key: BusinessTypeKey;
  label: string;
  detail: string;
}

export const BUSINESS_TYPE_OPTIONS: BusinessTypeOption[] = [
  {
    key: "sole_proprietorship",
    label: "Sole proprietorship",
    detail: "You operate under your own legal name or a trade name.",
  },
  {
    key: "llc",
    label: "Limited liability company (LLC)",
    detail: "Registered as a separate legal entity from its owner(s).",
  },
  {
    key: "corporation",
    label: "Corporation",
    detail: "Incorporated under state or federal law (C-corp or S-corp).",
  },
  {
    key: "partnership",
    label: "Partnership",
    detail: "Owned and operated by two or more people.",
  },
];

export function businessTypeLabel(key: BusinessTypeKey | null): string {
  if (key === null) return "Not selected";
  const found = BUSINESS_TYPE_OPTIONS.find((option) => option.key === key);
  return found ? found.label : "Not selected";
}

// ---- the seller's current standing, used to derive eligibility ----
export const ACCOUNT_PROFILE = {
  sellerName: "Marisol Ortega",
  currentAccountTypeLabel: "Individual",
  accountAgeDays: 412,
  openDisputes: 0,
  identityVerified: true,
  lifetimeSalesCount: 0,
};

export const MIN_ACCOUNT_AGE_DAYS = 30;

export type EligibilityKey =
  | "goodStanding"
  | "identityVerified"
  | "accountAge"
  | "salesHistory";

export interface EligibilityRequirement {
  key: EligibilityKey;
  label: string;
  detail: string;
  met: boolean;
}

// Deterministic derivation from ACCOUNT_PROFILE — not a magic boolean.
export const ELIGIBILITY_REQUIREMENTS: EligibilityRequirement[] = [
  {
    key: "goodStanding",
    label: "Account in good standing",
    detail: "No open disputes or active policy strikes.",
    met: ACCOUNT_PROFILE.openDisputes === 0,
  },
  {
    key: "identityVerified",
    label: "Identity verified",
    detail: "Government ID verification on file.",
    met: ACCOUNT_PROFILE.identityVerified,
  },
  {
    key: "accountAge",
    label: `Account at least ${MIN_ACCOUNT_AGE_DAYS} days old`,
    detail: `This account was opened ${ACCOUNT_PROFILE.accountAgeDays} days ago.`,
    met: ACCOUNT_PROFILE.accountAgeDays >= MIN_ACCOUNT_AGE_DAYS,
  },
  {
    key: "salesHistory",
    label: "No minimum sales history required",
    detail: "Business conversion is open to sellers with any sales history, including none.",
    met: true,
  },
];

// ---- before / after comparison ----
export interface ComparisonRow {
  key: string;
  label: string;
  individualValue: string;
  businessValue: string;
}

export const FEE_COMPARISON_ROWS: ComparisonRow[] = [
  {
    key: "finalValueFee",
    label: "Final value fee",
    individualValue: "12.5% of sale price",
    businessValue: "9.0% of sale price",
  },
  {
    key: "listingLimit",
    label: "Active listing limit",
    individualValue: "50 live listings",
    businessValue: "Unlimited live listings",
  },
  {
    key: "bulkTools",
    label: "Bulk tools",
    individualValue: "Not available",
    businessValue: "Bulk relist & bulk price-drop",
  },
  {
    key: "payoutSchedule",
    label: "Payout schedule",
    individualValue: "Weekly, every Monday",
    businessValue: "Daily, next business day",
  },
  {
    key: "buyerInvoices",
    label: "Buyer invoices",
    individualValue: "Not available",
    businessValue: "Itemized tax invoice on every sale",
  },
  {
    key: "storefrontBranding",
    label: "Storefront branding",
    individualValue: "Standard profile page",
    businessValue: "Custom storefront banner & About section",
  },
];

// Fixed calendar label standing in for "today" — never computed via
// `new Date()` so re-renders stay deterministic.
export const CONVERSION_EFFECTIVE_DATE_LABEL = "December 28, 2026";
