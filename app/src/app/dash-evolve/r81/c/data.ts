// Deterministic dummy data only. No Math.random, no Date.now, no bare `new Date()` — every date
// lives as a plain "YYYY-MM-DD" string and format.ts parses it by hand. Totals are derived, never
// duplicated: each account's ARR-at-risk figure is computed as the sum of its own risk factors'
// impact, and each composite health score is computed from its own three sub-scores — so the
// header stat and the itemised list can never disagree.

export type RiskTier = "critical" | "watch" | "healthy";
export type Severity = "critical" | "high" | "medium" | "low";
export type SignalKind = "usage_drop" | "ticket_spike" | "renewal_approaching" | "champion_departure" | "positive";
export type Priority = "now" | "soon" | "later";

export interface Csm {
  id: string;
  name: string;
  title: string;
  initials: string;
  photoId: string; // fixed Unsplash photo id — never chosen at random
}

export interface Signal {
  id: string;
  date: string; // YYYY-MM-DD
  kind: SignalKind;
  title: string;
  detail: string;
  severity: Severity | "info";
}

export interface RiskFactor {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  impactArr: number;
  detectedDate: string;
  trend: number[]; // 5-point deterministic sparkline, most recent last
}

export interface ActionItem {
  id: string;
  title: string;
  rationale: string;
  owner: string;
  priority: Priority;
}

export interface Account {
  id: string;
  name: string;
  segment: "Strategic" | "Enterprise" | "Growth";
  arr: number;
  renewalDate: string;
  csm: Csm;
  usage: number;
  support: number;
  renewalReadiness: number;
  usageTrend: number[]; // 12 weekly points
  signals: Signal[];
  riskFactors: RiskFactor[];
  actions: ActionItem[];
}

export const CSMS: Record<string, Csm> = {
  priya: {
    id: "priya",
    name: "Priya Nandan",
    title: "Senior CSM",
    initials: "PN",
    photoId: "1544005313-94ddf0286df2",
  },
  marcus: {
    id: "marcus",
    name: "Marcus Doyle",
    title: "CSM",
    initials: "MD",
    photoId: "1472099645785-5658abf4ff4e",
  },
  sana: {
    id: "sana",
    name: "Sana Iqbal",
    title: "Senior CSM",
    initials: "SI",
    photoId: "1494790108377-be9c29b29330",
  },
};

/** Shared weekly calendar used for every account's usage trend, oldest first. */
export const WEEK_LABELS = [
  "2026-09-28", "2026-10-05", "2026-10-12", "2026-10-19",
  "2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16",
  "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14",
] as const;

/** Composite score = 40% usage + 35% support + 25% renewal readiness, rounded once. */
function compositeScore(usage: number, support: number, renewalReadiness: number): number {
  return Math.round(usage * 0.4 + support * 0.35 + renewalReadiness * 0.25);
}

export function riskTierOf(score: number): RiskTier {
  if (score < 50) return "critical";
  if (score < 75) return "watch";
  return "healthy";
}

/** ARR at risk is always the sum of that account's own listed risk factors — never a separate figure. */
export function arrAtRisk(account: Account): number {
  return account.riskFactors.reduce((sum, f) => sum + f.impactArr, 0);
}

export function healthScore(account: Account): number {
  return compositeScore(account.usage, account.support, account.renewalReadiness);
}

const RAW_ACCOUNTS: Account[] = [
  {
    id: "anchorpoint",
    name: "Anchorpoint Logistics",
    segment: "Strategic",
    arr: 420000,
    renewalDate: "2027-02-14",
    csm: CSMS.priya,
    usage: 28,
    support: 34,
    renewalReadiness: 52,
    usageTrend: [84, 82, 79, 75, 70, 64, 58, 52, 46, 40, 36, 32],
    signals: [
      {
        id: "an-s1",
        date: "2026-11-05",
        kind: "usage_drop",
        title: "Weekly active seats down 41%",
        detail: "Active seats fell from 212 to 125 over six weeks, concentrated in the fulfillment workspace.",
        severity: "critical",
      },
      {
        id: "an-s2",
        date: "2026-11-18",
        kind: "champion_departure",
        title: "VP Operations — primary champion — departed",
        detail: "No successor has been introduced on the account; the former champion owned the renewal relationship.",
        severity: "critical",
      },
      {
        id: "an-s3",
        date: "2026-12-02",
        kind: "ticket_spike",
        title: "Three P1 tickets opened in ten days",
        detail: "All three cite the same route-optimization regression introduced in the November release.",
        severity: "high",
      },
      {
        id: "an-s4",
        date: "2026-12-15",
        kind: "renewal_approaching",
        title: "Renewal in 61 days, no QBR scheduled",
        detail: "No quarterly business review has been booked since the champion departure.",
        severity: "high",
      },
    ],
    riskFactors: [
      {
        id: "an-r1",
        title: "Usage collapse across core modules",
        description: "Weekly active usage index has fallen for six straight weeks with no recovery signal.",
        severity: "critical",
        impactArr: 180000,
        detectedDate: "2026-11-05",
        trend: [82, 74, 65, 58, 51],
      },
      {
        id: "an-r2",
        title: "Economic buyer relationship vacant",
        description: "The departed VP was the sole executive sponsor; no replacement contact is on file.",
        severity: "critical",
        impactArr: 140000,
        detectedDate: "2026-11-18",
        trend: [3, 3, 2, 1, 1],
      },
      {
        id: "an-r3",
        title: "Escalating support load",
        description: "Open P1 count has risen every week since the November release regression.",
        severity: "high",
        impactArr: 60000,
        detectedDate: "2026-12-02",
        trend: [3, 4, 5, 6, 8],
      },
      {
        id: "an-r4",
        title: "No renewal motion started",
        description: "Procurement has not been contacted; renewal readiness score is now below the watch threshold.",
        severity: "medium",
        impactArr: 40000,
        detectedDate: "2026-12-15",
        trend: [60, 58, 55, 53, 52],
      },
    ],
    actions: [
      { id: "an-a1", title: "Schedule an executive QBR within two weeks", rationale: "No sponsor contact since the champion departed; a QBR re-opens the relationship before the next billing cycle.", owner: "CSM + AE", priority: "now" },
      { id: "an-a2", title: "Identify and re-engage a new economic buyer", rationale: "The renewal has no owner on the customer side.", owner: "CSM", priority: "now" },
      { id: "an-a3", title: "Fast-track the P1 backlog with support engineering", rationale: "All three open P1s trace to one regression; a fix removes the loudest signal fastest.", owner: "Support engineering", priority: "soon" },
      { id: "an-a4", title: "Build a renewal business case ahead of the Q1 review", rationale: "Gives the new sponsor a concrete reason to re-commit once introduced.", owner: "CSM", priority: "soon" },
    ],
  },
  {
    id: "fathom",
    name: "Fathom Analytics",
    segment: "Enterprise",
    arr: 256000,
    renewalDate: "2027-05-01",
    csm: CSMS.marcus,
    usage: 70,
    support: 48,
    renewalReadiness: 74,
    usageTrend: [74, 73, 72, 70, 69, 71, 70, 69, 68, 70, 71, 70],
    signals: [
      {
        id: "fa-s1",
        date: "2026-11-10",
        kind: "ticket_spike",
        title: "Support volume up 2.1x after the v4 migration",
        detail: "Most tickets concern dashboard permissions carried over incorrectly from v3.",
        severity: "high",
      },
      {
        id: "fa-s2",
        date: "2026-11-29",
        kind: "usage_drop",
        title: "API call volume down 12% week over week",
        detail: "Decline is isolated to the reporting workspace; core analytics usage is flat.",
        severity: "medium",
      },
      {
        id: "fa-s3",
        date: "2026-12-10",
        kind: "positive",
        title: "New team added 14 seats",
        detail: "The data science group onboarded ahead of schedule, offsetting the reporting-workspace dip.",
        severity: "info",
      },
    ],
    riskFactors: [
      {
        id: "fa-r1",
        title: "Post-migration support surge",
        description: "Ticket volume has climbed every week since the v4 permissions migration shipped.",
        severity: "high",
        impactArr: 70000,
        detectedDate: "2026-11-10",
        trend: [12, 18, 24, 27, 31],
      },
      {
        id: "fa-r2",
        title: "Soft usage dip in the reporting workspace",
        description: "API call volume in reporting has slipped for three consecutive weeks.",
        severity: "medium",
        impactArr: 45000,
        detectedDate: "2026-11-29",
        trend: [91, 88, 85, 83, 80],
      },
    ],
    actions: [
      { id: "fa-a1", title: "Run a migration retro with support engineering", rationale: "Same permissions defect is generating most new tickets.", owner: "CSM", priority: "now" },
      { id: "fa-a2", title: "Confirm onboarding plan for the new 14 seats", rationale: "Early engagement from the data science group should be reinforced, not left to self-serve.", owner: "CSM", priority: "soon" },
      { id: "fa-a3", title: "Monitor reporting-workspace usage for two more cycles", rationale: "Too early to tell if the dip is migration friction or a real shift.", owner: "CSM", priority: "later" },
    ],
  },
  {
    id: "vireo",
    name: "Vireo Health Systems",
    segment: "Strategic",
    arr: 610000,
    renewalDate: "2027-08-20",
    csm: CSMS.sana,
    usage: 88,
    support: 81,
    renewalReadiness: 90,
    usageTrend: [70, 72, 74, 76, 78, 80, 82, 83, 85, 86, 87, 88],
    signals: [
      {
        id: "vi-s1",
        date: "2026-10-22",
        kind: "positive",
        title: "Exec sponsor floated a three-year commitment",
        detail: "Raised informally at the October steering meeting; no proposal has been drafted yet.",
        severity: "info",
      },
      {
        id: "vi-s2",
        date: "2026-11-30",
        kind: "renewal_approaching",
        title: "Renewal in 263 days — tracking well ahead of schedule",
        detail: "Earliest a renewal signal has fired for this account; included for completeness of the review.",
        severity: "low",
      },
      {
        id: "vi-s3",
        date: "2026-12-08",
        kind: "positive",
        title: "Adoption of the new analytics module up 22%",
        detail: "Clinical operations team is the fastest-growing segment inside the account.",
        severity: "info",
      },
    ],
    riskFactors: [
      {
        id: "vi-r1",
        title: "Champion concentration",
        description: "Two of three product champions report to the same director; a reorg there would be felt immediately.",
        severity: "low",
        impactArr: 20000,
        detectedDate: "2026-11-02",
        trend: [3, 3, 2, 2, 2],
      },
    ],
    actions: [
      { id: "vi-a1", title: "Document secondary champion relationships", rationale: "Reduces exposure to the director-level concentration noted above.", owner: "CSM", priority: "later" },
      { id: "vi-a2", title: "Turn the multi-year interest into a written proposal", rationale: "Sponsor-level interest is time-limited; a draft keeps the momentum.", owner: "AE", priority: "soon" },
    ],
  },
  {
    id: "ledgerbay",
    name: "Ledgerbay Finance",
    segment: "Growth",
    arr: 148000,
    renewalDate: "2027-01-18",
    csm: CSMS.priya,
    usage: 41,
    support: 55,
    renewalReadiness: 30,
    usageTrend: [68, 64, 60, 57, 54, 51, 48, 46, 44, 43, 42, 41],
    signals: [
      {
        id: "le-s1",
        date: "2026-11-01",
        kind: "usage_drop",
        title: "Daily active users down 25% since the Q4 re-org",
        detail: "Finance ops team was split across two business units in October; usage has not recovered.",
        severity: "high",
      },
      {
        id: "le-s2",
        date: "2026-12-01",
        kind: "renewal_approaching",
        title: "Renewal in 48 days, procurement not engaged",
        detail: "No response yet to the renewal notice sent in November.",
        severity: "critical",
      },
      {
        id: "le-s3",
        date: "2026-12-12",
        kind: "ticket_spike",
        title: "Recurring billing-export errors",
        detail: "Second report this month of the same monthly export job failing silently.",
        severity: "medium",
      },
    ],
    riskFactors: [
      {
        id: "le-r1",
        title: "Procurement unresponsive ahead of renewal",
        description: "Renewal is inside 60 days with no acknowledgement from the buying team.",
        severity: "critical",
        impactArr: 80000,
        detectedDate: "2026-12-01",
        trend: [58, 50, 42, 36, 30],
      },
      {
        id: "le-r2",
        title: "Usage contraction after the Q4 re-org",
        description: "The team that drove most daily usage was split across two business units.",
        severity: "high",
        impactArr: 48000,
        detectedDate: "2026-11-01",
        trend: [70, 64, 58, 52, 47],
      },
      {
        id: "le-r3",
        title: "Recurring export defect",
        description: "Monthly billing export has failed silently twice; finance ops has raised it both times.",
        severity: "medium",
        impactArr: 20000,
        detectedDate: "2026-12-12",
        trend: [1, 1, 2, 2, 2],
      },
    ],
    actions: [
      { id: "le-a1", title: "Escalate to procurement this week", rationale: "48 days to renewal with zero response is the single biggest exposure on this account.", owner: "AE", priority: "now" },
      { id: "le-a2", title: "Fix the billing-export defect", rationale: "Reported twice by the same team; a visible fix rebuilds trust ahead of the renewal conversation.", owner: "Support engineering", priority: "now" },
      { id: "le-a3", title: "Reconnect with both post-reorg stakeholders", rationale: "Usage split across two units needs two relationships, not one.", owner: "CSM", priority: "soon" },
    ],
  },
  {
    id: "kestrel",
    name: "Kestrel Robotics",
    segment: "Enterprise",
    arr: 332000,
    renewalDate: "2027-03-30",
    csm: CSMS.marcus,
    usage: 66,
    support: 70,
    renewalReadiness: 68,
    usageTrend: [78, 76, 74, 72, 70, 69, 68, 67, 67, 66, 66, 66],
    signals: [
      {
        id: "ke-s1",
        date: "2026-11-14",
        kind: "ticket_spike",
        title: "Integration errors after the API v3 deprecation notice",
        detail: "Custom integration was built directly against v3 endpoints now scheduled for removal.",
        severity: "medium",
      },
      {
        id: "ke-s2",
        date: "2026-12-05",
        kind: "usage_drop",
        title: "Secondary team's seats went dormant",
        detail: "The QA team stopped logging in after their sprint tooling changed in November.",
        severity: "medium",
      },
      {
        id: "ke-s3",
        date: "2026-12-18",
        kind: "positive",
        title: "Primary champion promoted to VP",
        detail: "Gives the account a stronger internal mandate heading into the renewal.",
        severity: "info",
      },
    ],
    riskFactors: [
      {
        id: "ke-r1",
        title: "Dormant secondary team seats",
        description: "QA seats have shown no logins in four weeks since their tooling change.",
        severity: "medium",
        impactArr: 36000,
        detectedDate: "2026-12-05",
        trend: [40, 36, 33, 30, 27],
      },
      {
        id: "ke-r2",
        title: "API v3 deprecation friction",
        description: "Integration built against v3 will break on removal unless migrated.",
        severity: "medium",
        impactArr: 24000,
        detectedDate: "2026-11-14",
        trend: [2, 3, 4, 4, 5],
      },
    ],
    actions: [
      { id: "ke-a1", title: "Re-activate dormant seats with a training session", rationale: "QA stopped using the product after a tooling change, not a dissatisfaction signal.", owner: "CSM", priority: "soon" },
      { id: "ke-a2", title: "Send the v3 migration guide directly to the integration owner", rationale: "Prevents a breaking change from becoming a support fire the week it lands.", owner: "Support engineering", priority: "now" },
    ],
  },
  {
    id: "brightwell",
    name: "Brightwell Capital",
    segment: "Growth",
    arr: 198000,
    renewalDate: "2027-06-12",
    csm: CSMS.sana,
    usage: 79,
    support: 76,
    renewalReadiness: 83,
    usageTrend: [68, 70, 71, 73, 74, 75, 76, 77, 77, 78, 78, 79],
    signals: [
      {
        id: "br-s1",
        date: "2026-11-20",
        kind: "positive",
        title: "Quarterly usage review scored 4.6 / 5 by stakeholders",
        detail: "Strongest score the account has recorded across four reviews.",
        severity: "info",
      },
      {
        id: "br-s2",
        date: "2026-12-09",
        kind: "renewal_approaching",
        title: "Renewal in 185 days — multi-year proposal drafted",
        detail: "Draft is with the account's budget owner, who is expected to change roles in Q1.",
        severity: "low",
      },
    ],
    riskFactors: [
      {
        id: "br-r1",
        title: "Budget owner change pending",
        description: "Current budget owner is expected to move teams before the renewal closes.",
        severity: "low",
        impactArr: 18000,
        detectedDate: "2026-12-01",
        trend: [2, 2, 1, 1, 1],
      },
    ],
    actions: [
      { id: "br-a1", title: "Confirm the incoming budget owner contact", rationale: "Avoids a gap in the renewal conversation when the role changes.", owner: "CSM", priority: "soon" },
      { id: "br-a2", title: "Send the multi-year proposal draft this week", rationale: "Momentum from the 4.6 / 5 review is best used while it is fresh.", owner: "AE", priority: "now" },
    ],
  },
];

export const ACCOUNTS: Account[] = RAW_ACCOUNTS;

export function defaultAccountId(): string {
  // Lead with the account that needs the most attention — the account with the lowest score.
  let worst = ACCOUNTS[0];
  for (const a of ACCOUNTS) {
    if (healthScore(a) < healthScore(worst)) worst = a;
  }
  return worst.id;
}
