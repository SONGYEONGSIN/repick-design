import type { LogEvent, Level } from "../data";
import { SERVICES, REGIONS } from "../data";

export type FilterField = "service" | "level" | "region" | "status" | "text";

export type FilterToken = {
  id: string;
  field: FilterField;
  label: string; // human-readable "field: value"
  value: string; // raw value used for matching
};

export const FIELD_LABELS: Record<FilterField, string> = {
  service: "Service",
  level: "Level",
  region: "Region",
  status: "Status",
  text: "Text",
};

export const FIELD_VALUE_OPTIONS: Record<FilterField, string[]> = {
  service: SERVICES.map((s) => s.name),
  level: ["info", "warn", "error"],
  region: [...REGIONS],
  status: [">=500", ">=400", "=200"],
  text: [],
};

let tokenCounter = 0;
export function makeTokenId(): string {
  tokenCounter += 1;
  return `tok-${tokenCounter}`;
}

export function labelFor(field: FilterField, value: string): string {
  return `${FIELD_LABELS[field]}: ${value}`;
}

function matchesStatus(status: number, rule: string): boolean {
  if (rule === ">=500") return status >= 500;
  if (rule === ">=400") return status >= 400;
  if (rule === "=200") return status === 200;
  return true;
}

export function applyFilters(events: LogEvent[], tokens: FilterToken[]): LogEvent[] {
  if (tokens.length === 0) return events;
  return events.filter((e) =>
    tokens.every((t) => {
      switch (t.field) {
        case "service":
          return e.service === t.value;
        case "level":
          return e.level === (t.value as Level);
        case "region":
          return e.region === t.value;
        case "status":
          return matchesStatus(e.status, t.value);
        case "text":
          return e.message.toLowerCase().includes(t.value.toLowerCase());
        default:
          return true;
      }
    })
  );
}
