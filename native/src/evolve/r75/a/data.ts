// native/src/evolve/r75/a/data.ts — auto-native-r75 candidate a.
//
// Deterministic dummy data for PresaleVerificationRequestScreen. No
// Math.random, Date.now, or bare `new Date()` anywhere below — every
// timestamp-shaped value is a fixed, hand-written string, and all duration
// math is plain integer arithmetic over a fixed constant (DEADLINE_SECONDS),
// never a wall-clock read.

export type ProofId = "timestamp" | "cert-macro" | "raking-light" | "cert-scan";

export interface ProofItemDef {
  id: ProofId;
  label: string;
  description: string;
  // Used in the band's "why blocked" sentence when this item is the reason
  // the buyer hasn't sent the request yet (there is no such sentence in this
  // screen today — kept for parity with the step-row shape elsewhere in the
  // catalog — but every def still carries it so the shape is reusable).
  blockingPhrase: string;
  // Shown once this exact item comes back fulfilled. Fixed per item, not
  // generated, so two runs of the app always say the same thing.
  fulfilledNote: string;
}

export const LISTING = {
  id: "LST-88214",
  title: "2003 Topps Chrome LeBron James Rookie — PSA 10",
  priceCents: 1840000,
  photoLabel: "Front of holder, as shown in the listing",
};

export const SELLER = {
  name: "Marcus Teller",
  handle: "@cardvault_marcus",
  salesCount: 312,
  memberSinceYear: "2019",
};

// Buyer-selectable proof items for THIS listing. Fixed order = display order
// in the picker; the same order is reused to filter the post-send checklist.
export const PROOF_ITEM_DEFS: ProofItemDef[] = [
  {
    id: "timestamp",
    label: "Hand-written timestamp photo",
    description:
      "The card next to a handwritten note with today's date, both in the same shot.",
    blockingPhrase: "a timestamp photo",
    fulfilledNote: "Received — today's date is visible and legible in the shot.",
  },
  {
    id: "cert-macro",
    label: "Certification number close-up",
    description:
      "A macro photo of the PSA cert number on the holder, sharp enough to read every digit.",
    blockingPhrase: "a cert number close-up",
    fulfilledNote: "Received — the cert number is sharp and matches the listing photos.",
  },
  {
    id: "raking-light",
    label: "Holder under raking light",
    description:
      "The sealed holder photographed at a low angle so any reseal or hairline crack would show.",
    blockingPhrase: "a raking-light photo",
    fulfilledNote: "Received — no sign of a reseal or crack under raking light.",
  },
  {
    id: "cert-scan",
    label: "Grading certificate scan",
    description:
      "A high-resolution scan of the PSA certificate lookup page for this exact cert number.",
    blockingPhrase: "a certificate scan",
    fulfilledNote: "Received — the certificate scan matches the holder's cert number.",
  },
];

// The order the seller would realistically be able to produce items in —
// quickest-to-capture first, the registry lookup last. Used only to pick
// which *requested* item becomes fulfilled next when the buyer checks for
// updates; never used to filter what's shown.
export const FULFILLMENT_PRIORITY: ProofId[] = [
  "timestamp",
  "cert-macro",
  "raking-light",
  "cert-scan",
];

// 48 hours, expressed once as plain seconds. Every duration shown on screen
// is derived from this constant and a live countdown integer — never from
// Date.now() or new Date().
export const DEADLINE_SECONDS = 48 * 60 * 60;

export function proofDefById(id: ProofId): ProofItemDef {
  const found = PROOF_ITEM_DEFS.find((def) => def.id === id);
  if (!found) throw new Error(`Unknown proof id: ${id}`);
  return found;
}

// --- Deterministic formatting helpers -------------------------------------
// Hermes has had inconsistent Intl coverage across RN versions, so currency
// grouping and durations are built with plain string/arithmetic helpers
// instead of toLocaleString/Intl.

export function formatCentsAsDollars(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const digits = String(dollars);
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    const posFromEnd = digits.length - i;
    grouped += digits[i];
    if (posFromEnd > 1 && posFromEnd % 3 === 1) grouped += ",";
  }
  return `$${grouped}`;
}

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return `${hours}:${padTwo(minutes)}:${padTwo(seconds)}`;
}
