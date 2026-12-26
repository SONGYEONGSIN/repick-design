// native/src/evolve/r69/c/data.ts
//
// Deterministic dummy data for the "Moderate Flagged Reviews" screen.
// No Math.random, no Date.now, no argument-less `new Date()` — every id,
// rating and reason below is a fixed literal so the screen renders the same
// list on every run.

export type FlagReason =
  | "Harassment"
  | "Off-topic"
  | "Suspected fake"
  | "Personal info"
  | "Spam link"
  | "Hate speech";

export type FlaggedReview = {
  id: string;
  reviewerInitials: string;
  rating: 1 | 2 | 3 | 4 | 5;
  excerpt: string;
  reason: FlagReason;
  flaggedByCount: number;
};

export const INITIAL_FLAGGED_REVIEWS: FlaggedReview[] = [
  {
    id: "rev-1001",
    reviewerInitials: "J.K.",
    rating: 1,
    excerpt:
      "Seller is a scammer, don't trust anyone with this username, reported to the police already.",
    reason: "Harassment",
    flaggedByCount: 4,
  },
  {
    id: "rev-1002",
    reviewerInitials: "M.P.",
    rating: 2,
    excerpt: "Item was fine I guess. Anyway here's my phone number if anyone wants to trade directly 010-....",
    reason: "Personal info",
    flaggedByCount: 2,
  },
  {
    id: "rev-1003",
    reviewerInitials: "S.R.",
    rating: 5,
    excerpt: "Great seller!! Also check out my store for way better deals, link in my profile.",
    reason: "Spam link",
    flaggedByCount: 6,
  },
  {
    id: "rev-1004",
    reviewerInitials: "T.W.",
    rating: 1,
    excerpt: "Package came two days late, but honestly the weather wasn't great so not really their fault.",
    reason: "Off-topic",
    flaggedByCount: 1,
  },
  {
    id: "rev-1005",
    reviewerInitials: "A.H.",
    rating: 1,
    excerpt: "This account clearly isn't a real buyer, five-star reviews posted minutes apart, feels staged.",
    reason: "Suspected fake",
    flaggedByCount: 3,
  },
  {
    id: "rev-1006",
    reviewerInitials: "D.N.",
    rating: 1,
    excerpt: "People like this seller shouldn't be allowed to use this app, disgusting behavior honestly.",
    reason: "Hate speech",
    flaggedByCount: 5,
  },
  {
    id: "rev-1007",
    reviewerInitials: "C.L.",
    rating: 3,
    excerpt: "Shipping box was a little dented. Also, does anyone know a good place to get lunch nearby?",
    reason: "Off-topic",
    flaggedByCount: 1,
  },
  {
    id: "rev-1008",
    reviewerInitials: "E.B.",
    rating: 2,
    excerpt: "Email me directly at this address for a better price outside the app, it's cheaper that way.",
    reason: "Personal info",
    flaggedByCount: 2,
  },
  {
    id: "rev-1009",
    reviewerInitials: "R.O.",
    rating: 5,
    excerpt: "Five stars, five stars, five stars. Buy from my shop too, best prices guaranteed, click here.",
    reason: "Spam link",
    flaggedByCount: 7,
  },
  {
    id: "rev-1010",
    reviewerInitials: "K.S.",
    rating: 1,
    excerpt: "Watch out, this seller's whole friend group leaves fake reviews for each other constantly.",
    reason: "Suspected fake",
    flaggedByCount: 3,
  },
  {
    id: "rev-1011",
    reviewerInitials: "V.F.",
    rating: 1,
    excerpt: "You people are all the same, every seller on this app is trying to rip off decent buyers.",
    reason: "Hate speech",
    flaggedByCount: 2,
  },
  {
    id: "rev-1012",
    reviewerInitials: "N.G.",
    rating: 4,
    excerpt: "Good item overall. Unrelated, but has anyone tried the new coffee place down the street?",
    reason: "Off-topic",
    flaggedByCount: 1,
  },
];
