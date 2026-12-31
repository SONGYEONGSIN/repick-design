// native/src/evolve/r82/b/data.ts
//
// Deterministic dummy data for the Connected Apps & Access screen. All dates
// and usage labels are fixed strings — no Math.random, no Date.now(), no
// argument-less `new Date()`.

export type AccessUsageStatus = "active" | "dormant";

export interface ConnectedApp {
  id: string;
  name: string;
  /** Short monogram shown in the row's icon badge — no emoji. */
  iconInitial: string;
  category: string;
  /** What this app is allowed to do with the seller/buyer's repick account. */
  scopes: string[];
  grantedDateLabel: string;
  lastUsedLabel: string;
  usageStatus: AccessUsageStatus;
}

export const connectedApps: ConnectedApp[] = [
  {
    id: "stocksync-pro",
    name: "StockSync Pro",
    iconInitial: "SS",
    category: "Inventory sync",
    scopes: ["Read your listings", "Update your listing quantities"],
    grantedDateLabel: "Connected Jan 8, 2026",
    lastUsedLabel: "Last used today",
    usageStatus: "active",
  },
  {
    id: "taxbridge",
    name: "TaxBridge",
    iconInitial: "TB",
    category: "Tax prep integration",
    scopes: ["Read your order history", "Read your payout history"],
    grantedDateLabel: "Connected Nov 2, 2025",
    lastUsedLabel: "Last used 3 days ago",
    usageStatus: "active",
  },
  {
    id: "crosspost-hub",
    name: "CrossPost Hub",
    iconInitial: "CP",
    category: "Social cross-posting",
    scopes: ["Read your listings", "Post on your behalf"],
    grantedDateLabel: "Connected Jun 19, 2025",
    lastUsedLabel: "Not used in 6 months",
    usageStatus: "dormant",
  },
  {
    id: "ledgerline",
    name: "LedgerLine Bookkeeping",
    iconInitial: "LL",
    category: "Bookkeeping export",
    scopes: [
      "Read your order history",
      "Read your payout history",
      "Read your profile",
    ],
    grantedDateLabel: "Connected Feb 27, 2025",
    lastUsedLabel: "Last used 2 weeks ago",
    usageStatus: "active",
  },
  {
    id: "shiprate-compare",
    name: "ShipRate Compare",
    iconInitial: "SR",
    category: "Shipping rate comparison",
    scopes: ["Read your listings", "Read your shipping addresses"],
    grantedDateLabel: "Connected Sep 30, 2025",
    lastUsedLabel: "Not used in 4 months",
    usageStatus: "dormant",
  },
];
