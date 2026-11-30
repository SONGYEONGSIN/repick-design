// native/src/evolve/r64/a/data.ts
// Deterministic dummy data for AccountDeletionRequestScreen. No Math.random,
// no Date.now(), no argument-less `new Date()` — every value below is a fixed literal.

export type DeletionReasonOption = {
  id: string;
  label: string;
};

export const DELETION_REASON_OPTIONS: DeletionReasonOption[] = [
  { id: "no-longer-use", label: "I no longer use repick" },
  { id: "privacy-concern", label: "I'm concerned about privacy or how my data is used" },
  { id: "bad-experience", label: "I had a bad experience with another buyer or seller" },
  { id: "switching-platform", label: "I'm moving to a different marketplace" },
  { id: "other", label: "Other reason" },
];

export type DeletionConsequence = {
  id: string;
  text: string;
};

export const DELETION_CONSEQUENCES: DeletionConsequence[] = [
  {
    id: "listings",
    text: "Every active listing you have posted will be permanently removed.",
  },
  {
    id: "buyer-history",
    text: "Your buyer purchase history and saved orders will be erased.",
  },
  {
    id: "wallet",
    text: "Any remaining wallet balance must be withdrawn first — it cannot be recovered after your account is deleted.",
  },
  {
    id: "reputation",
    text: "Your seller rating, written reviews, and earned badges will be permanently lost.",
  },
  {
    id: "irreversible",
    text: "This request cannot be cancelled once it has been processed.",
  },
];

export const ACCOUNT_SUMMARY = {
  displayName: "Jordan Ramirez",
  email: "jordan.ramirez@example.com",
  memberSince: "March 2022",
};
