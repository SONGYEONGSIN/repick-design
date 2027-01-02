export type FlagType = "listing" | "message" | "review";
export type FlagReason = "counterfeit" | "harassment" | "spam" | "prohibited-item" | "misleading";

export interface QueueItem {
  id: string;
  type: FlagType;
  title: string;
  excerpt: string;
  reason: FlagReason;
  confidence: number; // 0-100, deterministic literal
  reporterInitials: string;
  reporterName: string;
  submittedDate: string; // ISO literal
}

export const QUEUE: QueueItem[] = [
  { id: "Q-5120", type: "listing", title: "“Genuine” leather weekender bag, lot of 12", excerpt: "Stock photo reused from three other listings; brand stitching pattern does not match the authentic reference set on file.", reason: "counterfeit", confidence: 92, reporterInitials: "RT", reporterName: "Rosa Tanaka", submittedDate: "2026-12-11" },
  { id: "Q-5119", type: "message", title: "Buyer-to-seller DM, order #88213", excerpt: "“Pay me outside the platform and I will knock 15% off — use this number instead.”", reason: "spam", confidence: 88, reporterInitials: "DK", reporterName: "Devon Kallis", submittedDate: "2026-12-11" },
  { id: "Q-5118", type: "review", title: "1-star review on listing #41920", excerpt: "Review text targets the seller's name and home address directly rather than the product received.", reason: "harassment", confidence: 81, reporterInitials: "MF", reporterName: "Mariel Fontaine", submittedDate: "2026-12-10" },
  { id: "Q-5117", type: "listing", title: "Prescription-strength allergy tablets, bulk", excerpt: "Listing offers a pharmacy-only medication without any license or verification documents attached.", reason: "prohibited-item", confidence: 95, reporterInitials: "AO", reporterName: "Amara Osei", submittedDate: "2026-12-10" },
  { id: "Q-5116", type: "listing", title: "Vintage camera, “works perfectly”", excerpt: "Buyer-submitted photos after delivery show a cracked lens mount not visible in any listing photo.", reason: "misleading", confidence: 64, reporterInitials: "LP", reporterName: "Lucas Pereira", submittedDate: "2026-12-09" },
  { id: "Q-5115", type: "message", title: "Seller broadcast to 40 recent buyers", excerpt: "Identical promotional message sent to every recent buyer within an 11-minute window, flagged by the rate pattern filter.", reason: "spam", confidence: 77, reporterInitials: "System", reporterName: "Automated pattern filter", submittedDate: "2026-12-09" },
  { id: "Q-5114", type: "review", title: "5-star review, newly created account", excerpt: "Account created 40 minutes before posting; review text closely mirrors two other reviews on the same listing.", reason: "spam", confidence: 69, reporterInitials: "DK", reporterName: "Devon Kallis", submittedDate: "2026-12-08" },
  { id: "Q-5113", type: "listing", title: "Replica designer sunglasses, “inspired by”", excerpt: "Listing copy explicitly disclaims authenticity but uses the trademarked brand name in the title and tags.", reason: "counterfeit", confidence: 73, reporterInitials: "RT", reporterName: "Rosa Tanaka", submittedDate: "2026-12-08" },
  { id: "Q-5112", type: "message", title: "Reported DM thread, order #87410", excerpt: "Message accuses the other party of a crime unrelated to the transaction and includes a threat of exposure.", reason: "harassment", confidence: 85, reporterInitials: "MF", reporterName: "Mariel Fontaine", submittedDate: "2026-12-07" },
  { id: "Q-5111", type: "listing", title: "Fireworks assortment, local pickup only", excerpt: "Category-restricted item listed outside the permitted jurisdiction list for consumer fireworks.", reason: "prohibited-item", confidence: 90, reporterInitials: "AO", reporterName: "Amara Osei", submittedDate: "2026-12-06" },
  { id: "Q-5110", type: "review", title: "2-star review, delivery complaint", excerpt: "Review describes a late-carrier delivery issue outside the seller's control; flagged for possible misattribution, not removal.", reason: "misleading", confidence: 41, reporterInitials: "LP", reporterName: "Lucas Pereira", submittedDate: "2026-12-05" },
];

export const REASON_LABEL: Record<FlagReason, string> = {
  counterfeit: "Counterfeit",
  harassment: "Harassment",
  spam: "Spam",
  "prohibited-item": "Prohibited item",
  misleading: "Misleading",
};

export const TYPE_LABEL: Record<FlagType, string> = {
  listing: "Listing",
  message: "Message",
  review: "Review",
};

export type DecisionAction = "approved" | "rejected" | "escalated";

export interface Decision {
  itemId: string;
  action: DecisionAction;
  title: string;
}

export const DECISION_LABEL: Record<DecisionAction, string> = {
  approved: "Approved",
  rejected: "Rejected",
  escalated: "Escalated",
};
