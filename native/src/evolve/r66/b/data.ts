// native/src/evolve/r66/b/data.ts
// Deterministic dummy data for the "Report a Suspicious Message" screen.
// No Math.random() / Date.now() / argument-less new Date() — fixed values only.

export type ReportReasonId =
  | "off_platform_payment"
  | "suspicious_link"
  | "impersonation"
  | "other";

export interface ReportReasonOption {
  id: ReportReasonId;
  label: string;
  helper: string;
}

// The single fixed reported message this screen quotes read-only.
export const reportedMessage = {
  senderName: "yoonjupreloved",
  sentAt: "Dec 2, 4:47 PM",
  body:
    "Hey! I can't receive payments through the app right now, something's " +
    "broken on my end. Can you just send the $85 directly to my bank account " +
    "instead? I'll ship it out the same day, promise.",
};

// Fixed, short, mutually-exclusive reason list.
export const reportReasons: ReportReasonOption[] = [
  {
    id: "off_platform_payment",
    label: "Asking to pay outside the app",
    helper: "Requests a bank transfer, gift card, or payment app instead of repick checkout.",
  },
  {
    id: "suspicious_link",
    label: "Suspicious link",
    helper: "Message contains a link that looks unsafe or leads off repick.",
  },
  {
    id: "impersonation",
    label: "Impersonating repick or support staff",
    helper: "Claims to be repick, a moderator, or official support.",
  },
  {
    id: "other",
    label: "Other",
    helper: "Something else feels wrong about this message.",
  },
];

export const MAX_NOTE_LENGTH = 300;
