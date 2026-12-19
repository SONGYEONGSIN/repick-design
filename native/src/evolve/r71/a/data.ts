// Deterministic dummy data for the Installment Payment Plan screen (evolve-r71-a).
// No Math.random / Date.now / bare `new Date()` anywhere below — every value is
// either a fixed literal or arithmetic derived from fixed literals.

/**
 * Formats a KRW amount as a plain Latin-letter string (e.g. "KRW 128,000")
 * instead of using the "₩" glyph, which this repo has had to work around
 * twice already when placed directly next to tabular-nums text.
 */
export function wonLabel(amount: number): string {
  return `KRW ${amount.toLocaleString("en-US")}`;
}

export interface CheckoutItem {
  id: string;
  title: string;
  seller: string;
  price: number;
  minEligiblePrice: number;
}

export const checkoutItem: CheckoutItem = {
  id: "item-7714",
  title: "Vintage Leather Armchair",
  seller: "Moonlit Vintage Co.",
  price: 1248000,
  minEligiblePrice: 300000,
};

export interface InstallmentPlan {
  id: string;
  installmentCount: number;
  cadenceLabel: string;
  /** Fixed fee rate, expressed in basis points of the item price. */
  feeRateBasisPoints: number;
}

export const installmentPlans: InstallmentPlan[] = [
  { id: "plan-3", installmentCount: 3, cadenceLabel: "Monthly", feeRateBasisPoints: 0 },
  { id: "plan-6", installmentCount: 6, cadenceLabel: "Monthly", feeRateBasisPoints: 150 },
  { id: "plan-12", installmentCount: 12, cadenceLabel: "Monthly", feeRateBasisPoints: 300 },
];

export interface PlanBreakdown {
  feeAmount: number;
  totalPayable: number;
  perInstallment: number;
  /** The final installment absorbs any rounding remainder. */
  finalInstallment: number;
}

export function computePlanBreakdown(price: number, plan: InstallmentPlan): PlanBreakdown {
  const feeAmount = Math.round((price * plan.feeRateBasisPoints) / 10000);
  const totalPayable = price + feeAmount;
  const perInstallment = Math.floor(totalPayable / plan.installmentCount);
  const remainder = totalPayable - perInstallment * plan.installmentCount;
  const finalInstallment = perInstallment + remainder;
  return { feeAmount, totalPayable, perInstallment, finalInstallment };
}

export const planTermsSummary =
  "Installments are billed automatically to your saved payment method on the same day each month. Missing a scheduled installment may pause new purchases on your account until it's settled. Paying off the remaining balance early never adds extra cost.";

export const planTermsFull =
  "Full agreement: selecting a plan authorizes Repick to charge your saved payment method for each scheduled installment shown above, starting with the first installment today. Plan fees, where shown, are fixed at the moment you select a plan and will not change later. You may pay off the remaining balance in full at any time with no prepayment penalty. If a scheduled installment fails, we will retry it twice over the following five days; after two failed retries, future purchases using payment plans may be restricted until the balance is brought current. This plan applies only to the item shown on this screen and has no effect on any other order.";
