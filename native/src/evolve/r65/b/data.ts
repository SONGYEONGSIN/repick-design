// Deterministic dummy roster for the Manage Co-Seller Team Access screen.
// Dates are fixed literals — no Date.now()/new Date() at render time.

export type AccessTier = "owner" | "full" | "listing-only" | "view-only";

export interface CoSellerMember {
  id: string;
  name: string;
  tier: AccessTier;
  tierLabel: string;
  tierDescription: string;
  addedOn: string;
  lastActiveOn: string;
}

export const ACCESS_TIER_COPY: Record<AccessTier, { label: string; description: string }> = {
  owner: {
    label: "Owner",
    description: "Full control, including billing and team access.",
  },
  full: {
    label: "Full access",
    description: "Can list, ship, and message buyers.",
  },
  "listing-only": {
    label: "Listing only",
    description: "Can create and edit listings, but not ship or message buyers.",
  },
  "view-only": {
    label: "View only",
    description: "Can see orders but not edit anything.",
  },
};

export const INITIAL_TEAM: CoSellerMember[] = [
  {
    id: "cs-001",
    name: "Priya Chandran",
    tier: "full",
    tierLabel: ACCESS_TIER_COPY.full.label,
    tierDescription: ACCESS_TIER_COPY.full.description,
    addedOn: "Mar 4, 2025",
    lastActiveOn: "Nov 29, 2026",
  },
  {
    id: "cs-002",
    name: "Dmitri Okafor",
    tier: "full",
    tierLabel: ACCESS_TIER_COPY.full.label,
    tierDescription: ACCESS_TIER_COPY.full.description,
    addedOn: "Jun 17, 2025",
    lastActiveOn: "Nov 30, 2026",
  },
  {
    id: "cs-003",
    name: "Hana Westbrook",
    tier: "listing-only",
    tierLabel: ACCESS_TIER_COPY["listing-only"].label,
    tierDescription: ACCESS_TIER_COPY["listing-only"].description,
    addedOn: "Sep 2, 2025",
    lastActiveOn: "Nov 24, 2026",
  },
  {
    id: "cs-004",
    name: "Theo Marsh",
    tier: "view-only",
    tierLabel: ACCESS_TIER_COPY["view-only"].label,
    tierDescription: ACCESS_TIER_COPY["view-only"].description,
    addedOn: "Jan 11, 2026",
    lastActiveOn: "Nov 18, 2026",
  },
  {
    id: "cs-005",
    name: "Soojin Baek",
    tier: "view-only",
    tierLabel: ACCESS_TIER_COPY["view-only"].label,
    tierDescription: ACCESS_TIER_COPY["view-only"].description,
    addedOn: "Apr 28, 2026",
    lastActiveOn: "Nov 27, 2026",
  },
];
