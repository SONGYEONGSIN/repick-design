// native/src/evolve/r64/c/data.ts
// Deterministic dummy data for AutoRelistRulesScreen.
// No Math.random, no Date.now(), no argument-less `new Date()` — every value below
// is a fixed literal.

export type RelistRule = {
  id: string;
  triggerDays: number; // days unsold before the rule fires
  discountPercent: number; // 0 means "relist at original price"
  enabled: boolean;
};

export type TriggerOption = {
  days: number;
  label: string;
};

export type DiscountOption = {
  percent: number;
  label: string;
};

export const STARTER_RULES: RelistRule[] = [
  { id: "rule-1", triggerDays: 14, discountPercent: 10, enabled: true },
  { id: "rule-2", triggerDays: 30, discountPercent: 0, enabled: true },
  { id: "rule-3", triggerDays: 60, discountPercent: 30, enabled: false },
];

export const TRIGGER_OPTIONS: TriggerOption[] = [
  { days: 7, label: "7 days" },
  { days: 14, label: "14 days" },
  { days: 30, label: "30 days" },
  { days: 60, label: "60 days" },
];

export const DISCOUNT_OPTIONS: DiscountOption[] = [
  { percent: 0, label: "Original price" },
  { percent: 10, label: "10% off" },
  { percent: 20, label: "20% off" },
  { percent: 30, label: "30% off" },
];

export function formatRuleText(triggerDays: number, discountPercent: number): string {
  const discountPart =
    discountPercent === 0 ? "at original price" : `at ${discountPercent}% off`;
  return `Relist ${discountPart} after ${triggerDays} days unsold.`;
}
