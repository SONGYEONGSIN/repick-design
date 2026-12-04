/**
 * Thresh — deterministic recruiting-pipeline dataset.
 *
 * Everything below is computed from fixed literals with plain arithmetic (modulo cycling over
 * short lookup tables, array indexing, summation). There is no `Math.random`, `Date.now()` or
 * `new Date()` anywhere in this module or anything that reads it, so every render — server or
 * client — produces byte-identical numbers.
 */

export type StageId = "sourced" | "screened" | "interview" | "offer" | "hired";

export interface Stage {
  id: StageId;
  label: string;
  description: string;
}

export const STAGES: Stage[] = [
  { id: "sourced", label: "Sourced", description: "New applicants entering the pipeline" },
  { id: "screened", label: "Screened", description: "Passed the recruiter phone screen" },
  { id: "interview", label: "Interview", description: "In the onsite or panel interview loop" },
  { id: "offer", label: "Offer", description: "Offer extended, awaiting a decision" },
  { id: "hired", label: "Hired", description: "Accepted the offer and starting soon" },
];

const STAGE_ORDER: StageId[] = STAGES.map((s) => s.id);

export function stageById(id: StageId): Stage {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export function nextStageId(id: StageId): StageId | null {
  const i = STAGE_ORDER.indexOf(id);
  return i >= 0 && i < STAGE_ORDER.length - 1 ? STAGE_ORDER[i + 1] : null;
}

export type Department = "Engineering" | "Product" | "Design" | "Sales" | "Customer Support";

export const DEPARTMENTS: Department[] = ["Engineering", "Product", "Design", "Sales", "Customer Support"];

const ROLES_BY_DEPT: Record<Department, string[]> = {
  Engineering: ["Senior Backend Engineer", "Frontend Engineer", "Platform Engineer", "Mobile Engineer"],
  Product: ["Product Manager", "Associate Product Manager"],
  Design: ["Product Designer", "UX Researcher"],
  Sales: ["Account Executive", "Sales Development Rep"],
  "Customer Support": ["Support Specialist", "Support Team Lead"],
};

export const RECRUITERS = ["Priya Shah", "Marcus Webb", "Elena Torres", "Jordan Patel"];

// Short labels on purpose — these print inside a narrow table column as well as a board card, and
// "Inbound Application" truncated badly at the table's tightest width.
export type Source = "Referral" | "LinkedIn" | "Inbound" | "Agency";
const SOURCES: Source[] = ["Referral", "LinkedIn", "Inbound", "Agency"];

export const AVATAR_TONE_COUNT = 5;

export interface Candidate {
  id: string;
  name: string;
  initials: string;
  department: Department;
  role: string;
  recruiter: string;
  source: Source;
  stage: StageId;
  daysInStage: number;
  stalled: boolean;
  avatarTone: number;
}

// Full name, hand-written and deterministic — not generated from a random name table.
const NAMES = [
  "Sarah Kim",
  "James Okafor",
  "Maria Gonzalez",
  "David Chen",
  "Aisha Rahman",
  "Tom Becker",
  "Lucia Ferreira",
  "Noah Whitfield",
  "Priya Deshmukh",
  "Ethan Walsh",
  "Yuki Tanaka",
  "Grace Mensah",
  "Daniel Novak",
  "Fatima Siddiqui",
  "Oliver Brandt",
  "Hannah Lindqvist",
  "Marcus Reyes",
  "Elena Petrova",
  "Victor Adeyemi",
  "Clara Sundberg",
  // screened
  "Kenji Sato",
  "Isabella Rossi",
  "Liam O'Connell",
  "Nadia Haddad",
  "Benjamin Shaw",
  "Mei Lin",
  "Samuel Osei",
  "Charlotte Dupont",
  "Rohan Verma",
  "Amara Diallo",
  "Felix Hartmann",
  "Ingrid Solberg",
  // interview
  "Omar Farouk",
  "Beatriz Costa",
  "Connor Maguire",
  "Layla Hassan",
  "Theo Jansen",
  "Naomi Clarke",
  "Diego Morales",
  // offer
  "Wei Zhang",
  "Astrid Berg",
  "Jonas Weber",
  // hired
  "Priyanka Nair",
  "Lucas Berger",
];

// Days the candidate has sat in their *current* stage. A hand-chosen fixed sequence (not derived
// from any date arithmetic) with a handful of deliberate outliers per stage so the "stalled" flag
// below has real cards to land on.
const DAYS_IN_STAGE = [
  3, 7, 1, 14, 5, 2, 9, 4, 11, 6, 2, 8, 15, 3, 1, 6, 10, 2, 4, 13, // sourced (20)
  2, 6, 1, 9, 4, 12, 3, 5, 2, 7, 1, 10, // screened (12)
  3, 8, 1, 5, 2, 9, 4, // interview (7)
  2, 6, 1, // offer (3)
  3, 1, // hired (2)
];

// How many days in a stage counts as "stuck" before a card gets the stalled flag. Hired has no
// ceiling — it is the pipeline's success state, not something to flag.
const STALL_THRESHOLD: Record<StageId, number | null> = {
  sourced: 12,
  screened: 9,
  interview: 8,
  offer: 5,
  hired: null,
};

/** The "typical" days-in-stage ceiling used for the stalled flag — exposed so the UI can also
 * show time-in-stage as a progress bar against it. `null` means the stage has no ceiling. */
export function stallThreshold(stage: StageId): number | null {
  return STALL_THRESHOLD[stage];
}

function stageForIndex(i: number): StageId {
  if (i < 20) return "sourced";
  if (i < 32) return "screened";
  if (i < 39) return "interview";
  if (i < 42) return "offer";
  return "hired";
}

function initialsOf(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return (first + last).toUpperCase();
}

function toneIndexOf(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return sum % AVATAR_TONE_COUNT;
}

function buildCandidates(): Candidate[] {
  return NAMES.map((name, i) => {
    const stage = stageForIndex(i);
    const department = DEPARTMENTS[i % DEPARTMENTS.length];
    const roles = ROLES_BY_DEPT[department];
    const role = roles[Math.floor(i / DEPARTMENTS.length) % roles.length];
    const recruiter = RECRUITERS[i % RECRUITERS.length];
    const source = SOURCES[(i + 2) % SOURCES.length];
    const daysInStage = DAYS_IN_STAGE[i];
    const threshold = STALL_THRESHOLD[stage];
    const stalled = threshold !== null && daysInStage > threshold;
    return {
      id: `cand-${i + 1}`,
      name,
      initials: initialsOf(name),
      department,
      role,
      recruiter,
      source,
      stage,
      daysInStage,
      stalled,
      avatarTone: toneIndexOf(name),
    };
  });
}

export const INITIAL_CANDIDATES: Candidate[] = buildCandidates();

export function groupByStage(candidates: Candidate[]): Record<StageId, Candidate[]> {
  const map: Record<StageId, Candidate[]> = { sourced: [], screened: [], interview: [], offer: [], hired: [] };
  for (const c of candidates) map[c.stage].push(c);
  for (const id of STAGE_ORDER) {
    map[id] = [...map[id]].sort((a, b) => {
      if (b.daysInStage !== a.daysInStage) return b.daysInStage - a.daysInStage;
      return a.name.localeCompare(b.name);
    });
  }
  return map;
}

export interface FunnelStat {
  stage: Stage;
  /** "Reached this stage or further" — the classic cumulative funnel count. */
  count: number;
  /** Candidates sitting in this exact stage right now (matches the board column's own count). */
  snapshotCount: number;
  pctOfFirst: number;
  pctOfPrevious: number | null;
  dropOff: number | null;
}

/**
 * Derives the funnel entirely from the same candidate list the board renders — cumulative count
 * at stage i is just the sum of snapshot counts from stage i onward. That makes the funnel and the
 * board's column counts consistent by construction: there is no second, hand-maintained number
 * anywhere that could drift from the first.
 */
export function computeFunnel(candidates: Candidate[]): FunnelStat[] {
  const snapshotCounts = STAGES.map((s) => candidates.filter((c) => c.stage === s.id).length);
  const cumulative = STAGES.map((_, i) => snapshotCounts.slice(i).reduce((a, b) => a + b, 0));
  const first = cumulative[0] ?? 0;
  return STAGES.map((s, i) => {
    const count = cumulative[i];
    const prev = i === 0 ? null : cumulative[i - 1];
    return {
      stage: s,
      count,
      snapshotCount: snapshotCounts[i],
      pctOfFirst: first > 0 ? count / first : 0,
      pctOfPrevious: i === 0 ? null : prev && prev > 0 ? count / prev : null,
      dropOff: i === 0 || prev === null ? null : prev - count,
    };
  });
}

const intFormatter = new Intl.NumberFormat("en-US");
export function formatCount(n: number): string {
  return intFormatter.format(n);
}

const percentFormatter = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });
export function formatPercent(ratio: number | null): string {
  if (ratio === null || !Number.isFinite(ratio)) return "—";
  return percentFormatter.format(ratio);
}

export function formatDaysInStage(n: number): string {
  if (n === 0) return "Just moved";
  return `${formatCount(n)} ${n === 1 ? "day" : "days"} in stage`;
}
