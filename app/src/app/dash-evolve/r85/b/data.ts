// Deterministic evidence-log dataset for Provenance. No Math.random / Date.now / bare
// `new Date()` anywhere — entries are built from fixed arrays with index arithmetic, and
// `new Date(isoString)` (an explicit argument, not the banned no-arg form) is only used at
// render time for Intl formatting, never to read "now".

export type ActionType =
  | "policy_ack"
  | "access_grant"
  | "access_revoke"
  | "retention_delete"
  | "control_test"
  | "config_change"
  | "policy_update";

export type Framework = "SOC2" | "ISO27001";

export interface Actor {
  id: string;
  name: string;
  role: string;
  photoId: string | null; // null => automated/system actor, rendered with an icon tile
}

export interface EvidenceEntry {
  id: string;
  date: string; // "YYYY-MM-DD", used for filtering via plain string comparison
  timestamp: string; // full ISO 8601 UTC instant, for display formatting only
  actorId: string;
  actionType: ActionType;
  target: string;
  framework: Framework;
  summary: string;
  detail: {
    before: string;
    after: string;
    control: string;
    policyRef: string;
    snippet: string;
  };
}

export const ACTORS: Actor[] = [
  { id: "mara", name: "Mara Okafor", role: "Security Lead", photoId: "1534528741775-53994a69daeb" },
  { id: "diego", name: "Diego Sosa", role: "IT Administrator", photoId: "1507003211169-0a1dd7228f2d" },
  { id: "priya", name: "Priya Nandakumar", role: "Compliance Officer", photoId: "1500648767791-00dcc994a43e" },
  { id: "jonas", name: "Jonas Weber", role: "Platform Engineer", photoId: "1519244703995-f4e0f30006d5" },
  { id: "elena", name: "Elena Vasquez", role: "HR Operations", photoId: "1494790108377-be9c29b29330" },
  { id: "tobias", name: "Tobias Lindqvist", role: "DevOps Engineer", photoId: "1487412720507-e7ab37603c6f" },
  { id: "sofia", name: "Sofia Marchetti", role: "Finance Controller", photoId: "1519085360753-af0119f7cbe7" },
  { id: "system", name: "Policy Engine", role: "Automated process", photoId: null },
];

export function getActor(id: string): Actor {
  return ACTORS.find((a) => a.id === id) ?? ACTORS[0];
}

const TARGETS = [
  "Production AWS Org",
  "Customer Data Warehouse",
  "Payroll System",
  "SSO Identity Provider",
  "Support Ticketing Platform",
  "Core Banking API",
  "Employee Directory",
  "Vendor Risk Portal",
  "Backup Vault — EU-West",
  "Analytics Pipeline",
];

const ACTION_TYPES: ActionType[] = [
  "policy_ack",
  "access_grant",
  "access_revoke",
  "retention_delete",
  "control_test",
  "config_change",
  "policy_update",
];

// Calendar days that carry events. Today, per the console's fixed clock, is 2026-12-28 —
// the last entry in this list. ISO "YYYY-MM-DD" strings compare correctly with plain `<`/`>=`,
// so date-range filtering below never needs a Date object.
export const DATES = [
  "2026-11-18", "2026-11-21", "2026-11-25", "2026-11-29",
  "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05",
  "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12",
  "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19",
  "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-26", "2026-12-28",
] as const;

export const TODAY = "2026-12-28";

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function buildDetail(
  actionType: ActionType,
  actorName: string,
  target: string,
  entryId: string,
): { summary: string; before: string; after: string; control: string; policyRef: string; snippet: string } {
  switch (actionType) {
    case "policy_ack":
      return {
        summary: `${actorName} acknowledged the Acceptable Use Policy for ${target}.`,
        before: "Unacknowledged — policy v4.2 published to all staff",
        after: "Acknowledged — e-signature on file, v4.2",
        control: "Policy Attestation — Annual",
        policyRef: "SOC 2 CC1.4",
        snippet: `event=${entryId} action=policy_ack doc=aup-v4.2 result=signed`,
      };
    case "access_grant":
      return {
        summary: `${actorName} granted least-privilege access to ${target}.`,
        before: "No standing access",
        after: "Read/write — scoped Analyst role, 90-day review cycle",
        control: "Access Provisioning Review",
        policyRef: "ISO 27001 A.9.2.2",
        snippet: `event=${entryId} action=access_grant role=analyst target="${target}"`,
      };
    case "access_revoke":
      return {
        summary: `${actorName} revoked access to ${target} following a role change.`,
        before: "Active — Analyst role, 2 live sessions",
        after: "Revoked — role removed, all sessions terminated",
        control: "Access Deprovisioning — Offboarding",
        policyRef: "SOC 2 CC6.2",
        snippet: `event=${entryId} action=access_revoke target="${target}" sessions_killed=2`,
      };
    case "retention_delete":
      return {
        summary: `${actorName} purged records past the retention window in ${target}.`,
        before: "Retained 2,191 days (6y) — flagged by retention job",
        after: "Deleted — disposal certificate generated",
        control: "Data Retention & Disposal",
        policyRef: "ISO 27001 A.8.10",
        snippet: `event=${entryId} action=retention_delete target="${target}" method=crypto-erase`,
      };
    case "control_test":
      return {
        summary: `${actorName} completed the quarterly control test on ${target}.`,
        before: "Last tested prior quarter — Pass, 0 exceptions",
        after: "Pass — 0 exceptions, evidence attached",
        control: "Control Testing — Quarterly",
        policyRef: "SOC 2 CC4.1",
        snippet: `event=${entryId} action=control_test target="${target}" result=pass`,
      };
    case "config_change":
      return {
        summary: `${actorName} changed a security configuration on ${target}.`,
        before: "MFA optional for standard roles",
        after: "MFA enforced org-wide, no exceptions",
        control: "Change Management",
        policyRef: "ISO 27001 A.8.9",
        snippet: `event=${entryId} action=config_change target="${target}" field=mfa_required new_value=true`,
      };
    case "policy_update":
      return {
        summary: `${actorName} published a revision to the data-handling policy governing ${target}.`,
        before: "v2.1 — in review",
        after: "v2.2 — approved and distributed to affected teams",
        control: "Policy Lifecycle Management",
        policyRef: "SOC 2 CC1.2",
        snippet: `event=${entryId} action=policy_update doc_version=2.2 target="${target}"`,
      };
    default:
      return {
        summary: `${actorName} recorded an action on ${target}.`,
        before: "—",
        after: "—",
        control: "General Control",
        policyRef: "SOC 2 CC1.1",
        snippet: `event=${entryId}`,
      };
  }
}

function buildEntries(): EvidenceEntry[] {
  const entries: EvidenceEntry[] = [];
  DATES.forEach((date, dayIdx) => {
    const countForDay = (dayIdx % 3) + 1; // 1,2,3 repeating — deterministic, sums reconcile
    const dateCompact = date.replace(/-/g, "");
    for (let i = 0; i < countForDay; i++) {
      const actor = ACTORS[(dayIdx * 3 + i) % ACTORS.length];
      const target = TARGETS[(dayIdx + i * 3) % TARGETS.length];
      const actionType = ACTION_TYPES[(dayIdx * 2 + i * 5) % ACTION_TYPES.length];
      const hour = 8 + ((dayIdx * 5 + i * 7) % 10); // 08:00–17:59
      const minute = (dayIdx * 13 + i * 29) % 60;
      const id = `evt-${dateCompact}-${i}`;
      const built = buildDetail(actionType, actor.name, target, id);
      entries.push({
        id,
        date,
        timestamp: `${date}T${pad2(hour)}:${pad2(minute)}:00Z`,
        actorId: actor.id,
        actionType,
        target,
        framework: built.policyRef.startsWith("SOC 2") ? "SOC2" : "ISO27001",
        summary: built.summary,
        detail: {
          before: built.before,
          after: built.after,
          control: built.control,
          policyRef: built.policyRef,
          snippet: built.snippet,
        },
      });
    }
  });
  // Newest first — the timeline is strictly reverse-chronological.
  return entries.reverse();
}

export const ENTRIES: EvidenceEntry[] = buildEntries();

export const DATE_RANGE_OPTIONS = [
  { value: "7d", label: "7 days", cutoff: "2026-12-22" },
  { value: "30d", label: "30 days", cutoff: "2026-11-29" },
  { value: "all", label: "All time", cutoff: null },
] as const;

export type DateRangeValue = (typeof DATE_RANGE_OPTIONS)[number]["value"];

// Last 7 calendar days ending today, continuous (zero-filled) — feeds the sparkline only.
// Deliberately independent of the date-range facet filter above: its caption says exactly
// what window it covers so it never implies it is syncing with the active filter. Kept to 7
// bars (rather than a longer window) so each bar's hit target stays wide enough inside the
// 300px rail to clear the 24x24px pointer-target minimum.
export const SPARKLINE_DAYS: string[] = [
  "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28",
];

export function countsByDay(days: readonly string[], entries: readonly EvidenceEntry[]): number[] {
  return days.map((d) => entries.filter((e) => e.date === d).length);
}
