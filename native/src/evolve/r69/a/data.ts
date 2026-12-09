// native/src/evolve/r69/a/data.ts
// Deterministic dummy data for the direct deposit payout setup screen.
// No Math.random, no Date.now, no argument-less new Date().

export type BankOption = {
  id: string;
  label: string;
};

// A small, deterministic list of supported banks for the picker. Order is
// fixed (alphabetical-ish by how a seller would scan it, largest first is a
// real UX pattern for this domain) so re-renders never reorder the list.
export const BANK_OPTIONS: BankOption[] = [
  { id: "kb", label: "KB Kookmin Bank" },
  { id: "shinhan", label: "Shinhan Bank" },
  { id: "woori", label: "Woori Bank" },
  { id: "hana", label: "Hana Bank" },
  { id: "nh", label: "NH Nonghyup Bank" },
  { id: "ibk", label: "IBK Industrial Bank" },
  { id: "toss", label: "Toss Bank" },
  { id: "kakao", label: "Kakao Bank" },
];

// Seller identity this onboarding step belongs to — static, deterministic.
export const SELLER_NAME = "Jiwoo Han";

export const COPY = {
  title: "Set up direct deposit",
  subtitle:
    "Add a bank account so repick can pay out your sales automatically after each completed order.",
  bankLabel: "Bank",
  bankPlaceholder: "Select your bank",
  routingLabel: "Routing number",
  routingPlaceholder: "9-digit routing number",
  accountLabel: "Account number",
  accountPlaceholder: "Account number",
  holderLabel: "Account holder name",
  holderPlaceholder: "Full name on the account",
  holderHelper: "Must match the name on the bank account exactly.",
};
