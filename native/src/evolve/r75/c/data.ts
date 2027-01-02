// Deterministic dummy data for the Transfer Listing Ownership screen.
// No Math.random / Date.now / bare new Date anywhere below — every
// value is a fixed literal, or a string computed by hand from fixed
// literals (the 72h expiry window and its remaining-time label).

export type ListingForTransfer = {
  id: string;
  title: string;
  conditionLabel: string;
  priceWon: number;
};

export type SenderAccount = {
  id: string;
  handle: string;
  displayName: string;
};

export type RecipientAccount = {
  id: string;
  handle: string;
  displayName: string;
  tierLabel: "Verified dealer" | "New seller";
  memberSinceLabel: string;
  completedTransferCount: number;
};

export type TransferRecordStatus =
  | "pending"
  | "transferred"
  | "declined"
  | "expired"
  | "cancelled";

export type PastTransferRecord = {
  id: string;
  listingTitle: string;
  toHandle: string;
  toDisplayName: string;
  status: TransferRecordStatus;
  resolvedOnLabel: string;
  note: string;
};

export const LISTING: ListingForTransfer = {
  id: "lst-48213",
  title: "Leica M6 TTL Black, 35mm Rangefinder Body + 50mm Summicron",
  conditionLabel: "Condition: Excellent, fully serviced Aug 2026",
  priceWon: 2480000,
};

export const SENDER: SenderAccount = {
  id: "acct-you-1180",
  handle: "@mina.vintage",
  displayName: "Mina Delgado",
};

export const RECIPIENT_DIRECTORY: RecipientAccount[] = [
  {
    id: "acct-2291",
    handle: "@dohoon.reseller",
    displayName: "Dohoon Park",
    tierLabel: "Verified dealer",
    memberSinceLabel: "Member since 2019",
    completedTransferCount: 14,
  },
  {
    id: "acct-5560",
    handle: "@atelier.vintage",
    displayName: "Atelier Vintage Co.",
    tierLabel: "Verified dealer",
    memberSinceLabel: "Member since 2017",
    completedTransferCount: 42,
  },
  {
    id: "acct-7734",
    handle: "@minji.k",
    displayName: "Minji Kang",
    tierLabel: "New seller",
    memberSinceLabel: "Joined Oct 2026",
    completedTransferCount: 0,
  },
  {
    id: "acct-3012",
    handle: "@camera.cartel",
    displayName: "Camera Cartel LLC",
    tierLabel: "Verified dealer",
    memberSinceLabel: "Member since 2015",
    completedTransferCount: 9,
  },
];

// Filters the directory by handle, display name or account id. Plain
// case-insensitive substring match — no fuzzy ranking, nothing async.
export function filterRecipients(
  query: string,
  directory: RecipientAccount[] = RECIPIENT_DIRECTORY
): RecipientAccount[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return directory;
  return directory.filter(
    (a) =>
      a.handle.toLowerCase().includes(q) ||
      a.displayName.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q)
  );
}

// --- Fixed timing for the active request, once sent ---
// Every value below is a hand-computed literal derived from a fixed
// "sent at" instant. None of this reads the real clock.
export const TRANSFER_SENT_AT_LABEL = "Dec 18, 2026, 9:00 AM";
export const TRANSFER_EXPIRY_WINDOW_HOURS = 72;
export const TRANSFER_EXPIRES_AT_LABEL = "Dec 21, 2026, 9:00 AM";
// Fixed demo snapshot of "how far into the window we are", standing in
// for a real elapsed-time read. 24 of 72 hours have passed as of the
// moment this screen is viewed, so 48 remain.
export const TRANSFER_ELAPSED_HOURS_AT_VIEW = 24;
export const TRANSFER_REMAINING_HOURS =
  TRANSFER_EXPIRY_WINDOW_HOURS - TRANSFER_ELAPSED_HOURS_AT_VIEW;
export const TRANSFER_REMAINING_LABEL = `${TRANSFER_REMAINING_HOURS}h 0m`;

export const CANCELLED_AT_LABEL = "Dec 19, 2026, 1:00 PM";

export const PAST_TRANSFERS: PastTransferRecord[] = [
  {
    id: "tr-9021",
    listingTitle: "Bose QuietComfort 35 II Headphones",
    toHandle: "@atelier.vintage",
    toDisplayName: "Atelier Vintage Co.",
    status: "transferred",
    resolvedOnLabel: "Nov 2, 2026",
    note: "Atelier Vintage Co. accepted on Nov 2, 2026. Ownership moved immediately and could not be reversed.",
  },
  {
    id: "tr-8890",
    listingTitle: "Nikon F3 Film Body",
    toHandle: "@minji.k",
    toDisplayName: "Minji Kang",
    status: "declined",
    resolvedOnLabel: "Oct 14, 2026",
    note: "Minji Kang declined on Oct 14, 2026. Ownership stayed with your account; the listing was never affected.",
  },
  {
    id: "tr-8701",
    listingTitle: "Canon AE-1 Program Kit",
    toHandle: "@camera.cartel",
    toDisplayName: "Camera Cartel LLC",
    status: "expired",
    resolvedOnLabel: "Sep 30, 2026",
    note: "No response within 72 hours. The request expired on Sep 30, 2026; ownership stayed with your account.",
  },
  {
    id: "tr-8550",
    listingTitle: "Fujifilm X100V",
    toHandle: "@dohoon.reseller",
    toDisplayName: "Dohoon Park",
    status: "cancelled",
    resolvedOnLabel: "Sep 2, 2026",
    note: "You cancelled this request on Sep 2, 2026, before Dohoon Park responded.",
  },
];

// Groups the digits of a non-negative integer with commas, e.g.
// 2480000 -> "2,480,000". Regex-based (not a hand loop) so this stays a
// visibly distinct implementation from other won-formatting helpers
// already in this archive, while matching the same repo-wide decision
// to prefix "KRW" rather than place the ₩ glyph against tabular-nums
// text.
export function formatWon(amountWon: number): string {
  const sign = amountWon < 0 ? "-" : "";
  const digits = Math.trunc(Math.abs(amountWon)).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `KRW ${sign}${grouped}`;
}
