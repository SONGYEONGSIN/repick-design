// Shared types for the Hooksmith endpoint-builder wizard.

export type AuthMode = "none" | "bearer" | "hmac";
export type ContentType = "application/json" | "application/x-www-form-urlencoded";
export type HttpMethod = "POST" | "PUT";
export type PayloadTemplate = "full" | "minimal" | "custom";
export type BackoffStrategy = "fixed" | "exponential";
export type FilterCondition = "none" | "amount_gt" | "status_eq";
export type DisputeStatus = "succeeded" | "failed" | "refunded";

export interface WizardState {
  events: string[];
  endpointName: string;
  url: string;
  method: HttpMethod;
  contentType: ContentType;
  authMode: AuthMode;
  bearerToken: string;
  hmacSecret: string;
  riskAcknowledged: boolean;
  payloadTemplate: PayloadTemplate;
  customFields: string[];
  maxAttempts: number;
  backoff: BackoffStrategy;
  timeoutSeconds: number;
  filterCondition: FilterCondition;
  filterAmount: string;
  filterStatus: DisputeStatus;
  activateImmediately: boolean;
  testSent: boolean;
}

export type StepStatus = "complete" | "active" | "upcoming" | "error";

export interface StepDef {
  id: number;
  key: string;
  title: string;
  short: string;
}

export type EndpointStatus = "active" | "paused" | "failing" | "draft";

export interface EndpointRow {
  id: string;
  name: string;
  url: string;
  eventCount: number;
  status: EndpointStatus;
  successRate: number;
  lastDelivery: string;
  lastDeliverySort: number;
  owner: { name: string; initials: string };
}
