// Deterministic chat-intake script + payout model for the bike resale lane.
// No Math.random / Date.now / new Date anywhere — every number on the page
// is a pure function of the three chip taps, so the same three taps always
// produce the same transcript and the same offer, everywhere it is quoted.
//
// This is a FIXED-DEPTH, CHIP-ONLY decision tree — exactly three steps, never
// free text, never a continuous control. That is the deliberate difference
// from this catalog's one prior conversational-output precedent: a `negotiate()`
// style function driven by a price-cap slider crossed with a style selector,
// producing an open multi-turn dialogue with a no-deal branch. There is no
// slider, no continuous axis, and no "no-deal" here — the three questions and
// their chip sets are fixed in advance, the transcript always has the same
// shape (greeting, 3 answer pairs, final offer), and the tree bottoms out in
// one offer every time. It is a shorter, closed script, not an open
// negotiation space.

export type ConditionId = "like-new" | "some-wear" | "well-used";
export type IssueId = "nothing" | "cosmetic" | "accessory" | "repair";
export type UrgencyId = "today" | "week" | "no-rush";

export interface Chip<T extends string> {
  id: T;
  label: string;
}

export const CONDITION_CHIPS: Chip<ConditionId>[] = [
  { id: "like-new", label: "Like new" },
  { id: "some-wear", label: "Some wear" },
  { id: "well-used", label: "Well used" },
];

export const ISSUE_CHIPS: Chip<IssueId>[] = [
  { id: "nothing", label: "Nothing" },
  { id: "cosmetic", label: "Minor cosmetic" },
  { id: "accessory", label: "Missing an accessory" },
  { id: "repair", label: "Needs repair" },
];

export const URGENCY_CHIPS: Chip<UrgencyId>[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "no-rush", label: "No rush" },
];

/** Baseline resale value for a well-specced commuter/road bike in clean, A-grade shape. */
const BASE_VALUE = 340;

const CONDITION_GRADE: Record<
  ConditionId,
  { grade: "A" | "B" | "C"; gradeLabel: string; multiplier: number }
> = {
  "like-new": { grade: "A", gradeLabel: "Excellent", multiplier: 1 },
  "some-wear": { grade: "B", gradeLabel: "Good", multiplier: 0.82 },
  "well-used": { grade: "C", gradeLabel: "Fair", multiplier: 0.62 },
};

const ISSUE_CUT: Record<IssueId, number> = {
  nothing: 0,
  cosmetic: 0.04,
  accessory: 0.09,
  repair: 0.18,
};

const URGENCY_CUT: Record<UrgencyId, number> = {
  today: 0.06,
  week: 0.02,
  "no-rush": 0,
};

const URGENCY_NOTE: Record<UrgencyId, string> = {
  today: "cleared for an instant courier pickup today",
  week: "matched to a buyer and paid out within the week",
  "no-rush": "shopped to our top-matching buyer for the strongest price, whenever it lands",
};

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

export function gradeOf(condition: ConditionId) {
  return CONDITION_GRADE[condition];
}

export function issuePct(issue: IssueId): number {
  return Math.round(ISSUE_CUT[issue] * 100);
}

export function urgencyNote(urgency: UrgencyId): string {
  return URGENCY_NOTE[urgency];
}

export function labelOf<T extends string>(chips: Chip<T>[], id: T): string {
  return chips.find((c) => c.id === id)?.label ?? "";
}

/** Estimate after condition alone — the number the first assistant reply quotes. */
export function conditionOnlyEstimate(condition: ConditionId): number {
  return roundTo5(BASE_VALUE * CONDITION_GRADE[condition].multiplier);
}

/** Estimate after condition + issue — the number the second assistant reply quotes. */
export function conditionAndIssueEstimate(condition: ConditionId, issue: IssueId): number {
  const { multiplier } = CONDITION_GRADE[condition];
  return roundTo5(BASE_VALUE * multiplier * (1 - ISSUE_CUT[issue]));
}

/** The final payout — a pure function of all three answers, computed fresh every time. */
export function finalOffer(condition: ConditionId, issue: IssueId, urgency: UrgencyId): number {
  const { multiplier } = CONDITION_GRADE[condition];
  return roundTo5(
    BASE_VALUE * multiplier * (1 - ISSUE_CUT[issue]) * (1 - URGENCY_CUT[urgency])
  );
}

export interface ChatState {
  condition: ConditionId | null;
  issue: IssueId | null;
  urgency: UrgencyId | null;
}

export const INITIAL_CHAT_STATE: ChatState = {
  condition: null,
  issue: null,
  urgency: null,
};

export type ChatStep = 0 | 1 | 2 | 3; // 3 = done, offer is final

export function stepOf(state: ChatState): ChatStep {
  if (!state.condition) return 0;
  if (!state.issue) return 1;
  if (!state.urgency) return 2;
  return 3;
}

/** Progressive display number for the hero's live estimate card — tracks the
 * chat exactly: DEFAULT_OFFER before any tap, then condition-only, then
 * condition+issue, then the true final offer once all three are answered. */
export function runningEstimate(state: ChatState): number {
  if (state.condition && state.issue && state.urgency) {
    return finalOffer(state.condition, state.issue, state.urgency);
  }
  if (state.condition && state.issue) {
    return conditionAndIssueEstimate(state.condition, state.issue);
  }
  if (state.condition) {
    return conditionOnlyEstimate(state.condition);
  }
  return DEFAULT_OFFER;
}

export type BubbleRole = "assistant" | "user";
export interface Bubble {
  id: string;
  role: BubbleRole;
  text: string;
}

/**
 * Builds the entire transcript fresh from `state` on every call — there is no
 * separate "history" array that accumulates independently of the three
 * answers, so a restart (resetting state to INITIAL_CHAT_STATE) can never
 * leave a stale bubble behind: the next render simply derives the one-bubble
 * greeting again.
 */
export function buildTranscript(state: ChatState): Bubble[] {
  const bubbles: Bubble[] = [
    {
      id: "greet",
      role: "assistant",
      text: "Let's get your bike's offer in three taps. First — what's the condition?",
    },
  ];

  if (!state.condition) return bubbles;

  const condLabel = labelOf(CONDITION_CHIPS, state.condition);
  bubbles.push({ id: "u-condition", role: "user", text: condLabel });

  const { grade, gradeLabel } = gradeOf(state.condition);
  const step1 = conditionOnlyEstimate(state.condition);
  bubbles.push({
    id: "a-condition",
    role: "assistant",
    text: `${condLabel} lands you at Grade ${grade} (${gradeLabel}) — that starts you around $${step1}. Anything missing or wrong with it?`,
  });

  if (!state.issue) return bubbles;

  const issueLabel = labelOf(ISSUE_CHIPS, state.issue);
  bubbles.push({ id: "u-issue", role: "user", text: issueLabel });

  const step2 = conditionAndIssueEstimate(state.condition, state.issue);
  const pct = issuePct(state.issue);
  const issueLine =
    state.issue === "nothing"
      ? `No deductions there — Grade ${grade} holds at $${step2}.`
      : `${issueLabel} on a Grade ${grade} bike trims it to $${step2}, about ${pct}% off the clean-bike baseline.`;
  bubbles.push({
    id: "a-issue",
    role: "assistant",
    text: `${issueLine} Last one — how soon do you need the cash?`,
  });

  if (!state.urgency) return bubbles;

  const urgencyLabel = labelOf(URGENCY_CHIPS, state.urgency);
  bubbles.push({ id: "u-urgency", role: "user", text: urgencyLabel });

  const offer = finalOffer(state.condition, state.issue, state.urgency);
  const issueJoin = state.issue === "nothing" ? "no issues noted" : issueLabel.toLowerCase();
  bubbles.push({
    id: "a-offer",
    role: "assistant",
    text: `${condLabel}, ${issueJoin}, ${urgencyLabel.toLowerCase()} — here's your repick offer: $${offer}, ${urgencyNote(
      state.urgency
    )}.`,
  });

  return bubbles;
}

// Default illustrative scenario shown before the chat is finished. It is
// computed by the exact same finalOffer() the live chat uses — never a
// separate hand-typed number — so it can never drift from what the chat
// itself would produce for that combination.
export const DEFAULT_CONDITION: ConditionId = "some-wear";
export const DEFAULT_ISSUE: IssueId = "nothing";
export const DEFAULT_URGENCY: UrgencyId = "week";
export const DEFAULT_OFFER = finalOffer(DEFAULT_CONDITION, DEFAULT_ISSUE, DEFAULT_URGENCY);
