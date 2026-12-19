export type Severity = "critical" | "high" | "medium" | "low" | "none";
export type Window = "24h" | "7d" | "30d";

export interface AssetNode {
  id: string;
  name: string;
  kind: string;
  exposed: boolean;
  severity: Severity;
  x: number;
  y: number;
}

export interface AssetEdge {
  from: string;
  to: string;
}

export interface Finding {
  id: string;
  assetId: string;
  cve: string;
  severity: Severity;
  summary: string;
  detectedWindow: Window;
  status: "open" | "acknowledged" | "resolved";
}

/** Fixed layered layout — depth-from-internet on the x axis, hand-placed y to
 * avoid overlap. No simulation, no randomness: every coordinate below is a
 * literal so the graph renders identically on every pass. viewBox: 0 0 760 420. */
export const ASSETS: AssetNode[] = [
  { id: "edge-lb-01", name: "Load balancer", kind: "Load balancer", exposed: true, severity: "high", x: 70, y: 70 },
  { id: "api-gw-public", name: "API gateway", kind: "API gateway", exposed: true, severity: "critical", x: 70, y: 180 },
  { id: "cdn-static", name: "CDN / static bucket", kind: "Storage bucket", exposed: true, severity: "medium", x: 70, y: 290 },
  { id: "partner-api", name: "Partner API", kind: "API gateway", exposed: true, severity: "medium", x: 70, y: 390 },

  { id: "auth-svc", name: "Auth service", kind: "Service", exposed: false, severity: "critical", x: 290, y: 60 },
  { id: "web-app-svc", name: "Web app service", kind: "Service", exposed: false, severity: "low", x: 290, y: 150 },
  { id: "image-svc", name: "Image service", kind: "Service", exposed: false, severity: "none", x: 290, y: 250 },
  { id: "cache-redis", name: "Cache (Redis)", kind: "Cache", exposed: false, severity: "medium", x: 290, y: 330 },
  { id: "analytics-svc", name: "Analytics service", kind: "Service", exposed: false, severity: "low", x: 290, y: 400 },

  { id: "billing-svc", name: "Billing service", kind: "Service", exposed: false, severity: "high", x: 510, y: 90 },
  { id: "user-db", name: "User database", kind: "Database", exposed: false, severity: "critical", x: 510, y: 190 },
  { id: "orders-db", name: "Orders database", kind: "Database", exposed: false, severity: "low", x: 510, y: 290 },
  { id: "iam-role-ci", name: "IAM role: CI deploy", kind: "IAM role", exposed: false, severity: "high", x: 510, y: 380 },

  { id: "secrets-vault", name: "Secrets vault", kind: "Secrets store", exposed: false, severity: "none", x: 700, y: 110 },
  { id: "audit-log-store", name: "Audit log store", kind: "Storage bucket", exposed: false, severity: "none", x: 700, y: 230 },
  { id: "backup-store", name: "Backup store", kind: "Storage bucket", exposed: false, severity: "medium", x: 700, y: 340 },
];

export const EDGES: AssetEdge[] = [
  { from: "edge-lb-01", to: "api-gw-public" },
  { from: "api-gw-public", to: "auth-svc" },
  { from: "api-gw-public", to: "web-app-svc" },
  { from: "partner-api", to: "auth-svc" },
  { from: "cdn-static", to: "image-svc" },
  { from: "auth-svc", to: "user-db" },
  { from: "auth-svc", to: "iam-role-ci" },
  { from: "web-app-svc", to: "cache-redis" },
  { from: "web-app-svc", to: "billing-svc" },
  { from: "web-app-svc", to: "orders-db" },
  { from: "analytics-svc", to: "orders-db" },
  { from: "image-svc", to: "backup-store" },
  { from: "billing-svc", to: "user-db" },
  { from: "orders-db", to: "audit-log-store" },
  { from: "iam-role-ci", to: "secrets-vault" },
  { from: "cache-redis", to: "user-db" },
];

export const FINDINGS: Finding[] = [
  { id: "F-1001", assetId: "api-gw-public", cve: "CVE-2026-41122", severity: "critical", summary: "Unauthenticated request-smuggling path on the public ingress route.", detectedWindow: "24h", status: "open" },
  { id: "F-1002", assetId: "auth-svc", cve: "CVE-2026-40988", severity: "critical", summary: "Session token validation accepts an expired signing key during rotation.", detectedWindow: "24h", status: "open" },
  { id: "F-1003", assetId: "user-db", cve: "CVE-2026-39650", severity: "critical", summary: "Reachable from auth-svc and cache-redis with no network policy boundary between tiers.", detectedWindow: "7d", status: "acknowledged" },
  { id: "F-1004", assetId: "edge-lb-01", cve: "CVE-2026-38210", severity: "high", summary: "TLS listener still accepts a deprecated cipher suite on the public interface.", detectedWindow: "7d", status: "open" },
  { id: "F-1005", assetId: "billing-svc", cve: "CVE-2026-37744", severity: "high", summary: "Outbound webhook signer key has not been rotated in 400+ days.", detectedWindow: "30d", status: "open" },
  { id: "F-1006", assetId: "iam-role-ci", cve: "CVE-2026-37022", severity: "high", summary: "CI deploy role retains write access to the secrets vault outside deploy windows.", detectedWindow: "7d", status: "acknowledged" },
  { id: "F-1007", assetId: "partner-api", cve: "CVE-2026-36510", severity: "medium", summary: "Rate limiting is per-IP only; a distributed partner credential leak would bypass it.", detectedWindow: "30d", status: "open" },
  { id: "F-1008", assetId: "cdn-static", cve: "CVE-2026-35902", severity: "medium", summary: "Bucket listing is disabled, but object ACLs are not yet verified individually.", detectedWindow: "30d", status: "resolved" },
  { id: "F-1009", assetId: "cache-redis", cve: "CVE-2026-35411", severity: "medium", summary: "Redis AUTH password has not been rotated since the last incident review.", detectedWindow: "7d", status: "open" },
  { id: "F-1010", assetId: "backup-store", cve: "CVE-2026-34880", severity: "medium", summary: "Backup objects are encrypted at rest but the KMS key has an overly broad grant.", detectedWindow: "30d", status: "resolved" },
  { id: "F-1011", assetId: "web-app-svc", cve: "CVE-2026-34290", severity: "low", summary: "Verbose error responses include an internal stack trace behind a debug flag.", detectedWindow: "30d", status: "resolved" },
  { id: "F-1012", assetId: "analytics-svc", cve: "CVE-2026-33715", severity: "low", summary: "Outbound analytics export job runs with broader read scope than it needs.", detectedWindow: "30d", status: "open" },
  { id: "F-1013", assetId: "orders-db", cve: "CVE-2026-33140", severity: "low", summary: "Read replica lag metric exposed on an internal-only diagnostics route.", detectedWindow: "7d", status: "acknowledged" },
];

export function findingsInWindow(window: Window): Finding[] {
  const order: Window[] = ["24h", "7d", "30d"];
  const cutoffIndex = order.indexOf(window);
  return FINDINGS.filter((f) => order.indexOf(f.detectedWindow) <= cutoffIndex);
}

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  none: "None",
};

export const WINDOW_LABEL: Record<Window, string> = {
  "24h": "Last 24h",
  "7d": "Last 7d",
  "30d": "Last 30d",
};
