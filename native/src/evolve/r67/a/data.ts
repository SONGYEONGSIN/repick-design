// native/src/evolve/r67/a/data.ts
//
// Fixed, deterministic dummy data for the teen spending-limits screen. No
// Math.random()/Date.now()/new Date() — every value here is a literal.

export type SpendingCategory = {
  id: string;
  label: string;
};

// A believable fixed set of purchase categories a guardian can restrict a
// teen buyer account to. Order is the display order.
export const spendingCategories: SpendingCategory[] = [
  { id: "books", label: "Books" },
  { id: "clothing", label: "Clothing" },
  { id: "school-supplies", label: "School Supplies" },
  { id: "electronics", label: "Electronics & Accessories" },
  { id: "toys-games", label: "Toys & Games" },
];

export type PendingApprovalPurchase = {
  id: string;
  itemTitle: string;
  categoryId: string;
  amount: number;
  date: string;
  status: "waiting" | "approved" | "declined";
};

// "Recent purchases needing approval" preview list — fixed sample data, not
// affected by the limit fields above (those govern future purchases only).
export const recentPurchasesNeedingApproval: PendingApprovalPurchase[] = [
  {
    id: "txn-1042",
    itemTitle: "Used graphing calculator",
    categoryId: "school-supplies",
    amount: 42000,
    date: "Dec 2",
    status: "waiting",
  },
  {
    id: "txn-1038",
    itemTitle: "Winter jacket, size M",
    categoryId: "clothing",
    amount: 38500,
    date: "Nov 29",
    status: "approved",
  },
  {
    id: "txn-1031",
    itemTitle: "Wireless earbuds",
    categoryId: "electronics",
    amount: 55000,
    date: "Nov 24",
    status: "declined",
  },
];

export type TeenLimitsProfile = {
  teenName: string;
  accountLabel: string;
  dailySpendingCap: number;
  approvalThreshold: number;
  restrictToCategories: boolean;
  allowedCategoryIds: string[];
};

// Last-saved starting values for the sub-account being managed.
export const teenLimitsProfile: TeenLimitsProfile = {
  teenName: "Jordan",
  accountLabel: "Jordan's buyer account",
  dailySpendingCap: 30000,
  approvalThreshold: 15000,
  restrictToCategories: true,
  allowedCategoryIds: ["books", "school-supplies"],
};
