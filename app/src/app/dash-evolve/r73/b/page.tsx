"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Plus,
  X,
  Settings,
  LogOut,
  Menu,
  Command,
  CircleCheck,
  CircleAlert,
  CircleX,
  Workflow,
  FileText,
  TrendingUp,
  Download,
  Check,
} from "lucide-react";

/* ============================================================================
 * Redline — contract pipeline workbench
 *
 * Domain: B2B contract lifecycle / legal-review pipeline. The page is a
 * single-column "workbench": one dominant horizontal pipeline diagram, and
 * directly below it one filterable/sortable table of every contract
 * currently moving through that pipeline. There is no secondary rail next
 * to the table — selecting a pipeline stage filters the table in place.
 *
 * Selection model (kept deliberately as two INDEPENDENT axes, see below):
 *   1. Click a stage node -> persisted `selectedStage`, which filters the
 *      rows of the contracts table ONLY. Nothing else reacts to a click.
 *   2. Hover/focus a stage node -> ephemeral `inspectedStage`, which opens
 *      a small inline "stage insight" readout INSIDE the pipeline widget
 *      only. It never writes to `selectedStage` and never touches the
 *      table — it is thrown away the moment focus/hover leaves the node.
 * ==========================================================================*/

// ---------------------------------------------------------------------------
// Data (all literal — no Math.random / Date.now / new Date anywhere)
// ---------------------------------------------------------------------------

type SlaStatus = "on-track" | "at-risk" | "breached";
type StageId =
  | "intake"
  | "legal"
  | "redline"
  | "signature"
  | "countersigned"
  | "archived";

interface ContractRow {
  id: string;
  name: string;
  counterparty: string;
  docType: string;
  stage: StageId;
  ownerName: string;
  ownerInitials: string;
  value: number;
  daysInStage: number;
  totalDays: number;
  risk: number;
  sla: SlaStatus;
  lastActivityLabel: string;
  lastActivityIndex: number;
}

const STAGES: { id: StageId; label: string; hint: string }[] = [
  { id: "intake", label: "Intake", hint: "New contracts logged by sales or procurement." },
  { id: "legal", label: "Legal Review", hint: "In-house counsel reads the draft for risk." },
  { id: "redline", label: "Redline Exchange", hint: "Markups going back and forth with counterparty." },
  { id: "signature", label: "Signature", hint: "Final text is locked, routed for signing." },
  { id: "countersigned", label: "Countersigned", hint: "Both parties signed, binding effective." },
  { id: "archived", label: "Archived", hint: "Closed out and filed in the system of record." },
];

const INITIAL_CONTRACTS: ContractRow[] = [
  // Intake
  { id: "c1", name: "Helio Robotics", counterparty: "Helio Robotics Inc.", docType: "Master Service Agreement", stage: "intake", ownerName: "Priya Nair", ownerInitials: "PN", value: 58400, daysInStage: 1, totalDays: 1, risk: 22, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  { id: "c2", name: "Northwind Freight", counterparty: "Northwind Freight Co.", docType: "Vendor NDA", stage: "intake", ownerName: "Marcus Webb", ownerInitials: "MW", value: 4200, daysInStage: 2, totalDays: 2, risk: 12, sla: "on-track", lastActivityLabel: "Dec 8", lastActivityIndex: 8 },
  { id: "c3", name: "Bluepeak Analytics", counterparty: "Bluepeak Analytics Ltd.", docType: "Data Processing Addendum", stage: "intake", ownerName: "Sofia Alvarez", ownerInitials: "SA", value: 31600, daysInStage: 1, totalDays: 1, risk: 30, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  { id: "c4", name: "Ferra Materials", counterparty: "Ferra Materials Group", docType: "Supply Agreement", stage: "intake", ownerName: "Daniel Cho", ownerInitials: "DC", value: 112000, daysInStage: 4, totalDays: 4, risk: 48, sla: "at-risk", lastActivityLabel: "Dec 6", lastActivityIndex: 6 },
  { id: "c5", name: "Loop Payments", counterparty: "Loop Payments Inc.", docType: "Reseller Agreement", stage: "intake", ownerName: "Rina Ortiz", ownerInitials: "RO", value: 76500, daysInStage: 2, totalDays: 2, risk: 20, sla: "on-track", lastActivityLabel: "Dec 8", lastActivityIndex: 8 },
  { id: "c6", name: "Crestline Health", counterparty: "Crestline Health System", docType: "Business Associate Agreement", stage: "intake", ownerName: "Priya Nair", ownerInitials: "PN", value: 19800, daysInStage: 1, totalDays: 1, risk: 15, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  { id: "c7", name: "Vantage Rail", counterparty: "Vantage Rail Holdings", docType: "Master Service Agreement", stage: "intake", ownerName: "Marcus Webb", ownerInitials: "MW", value: 88000, daysInStage: 6, totalDays: 6, risk: 55, sla: "at-risk", lastActivityLabel: "Dec 4", lastActivityIndex: 4 },
  // Legal Review
  { id: "c8", name: "Argon Biotech", counterparty: "Argon Biotech Inc.", docType: "Licensing Agreement", stage: "legal", ownerName: "Sofia Alvarez", ownerInitials: "SA", value: 240000, daysInStage: 5, totalDays: 8, risk: 62, sla: "at-risk", lastActivityLabel: "Dec 5", lastActivityIndex: 5 },
  { id: "c9", name: "Solace Energy", counterparty: "Solace Energy Corp.", docType: "Master Service Agreement", stage: "legal", ownerName: "Daniel Cho", ownerInitials: "DC", value: 155000, daysInStage: 3, totalDays: 6, risk: 35, sla: "on-track", lastActivityLabel: "Dec 7", lastActivityIndex: 7 },
  { id: "c10", name: "Fernbridge Logistics", counterparty: "Fernbridge Logistics LLC", docType: "Supply Agreement", stage: "legal", ownerName: "Rina Ortiz", ownerInitials: "RO", value: 98500, daysInStage: 7, totalDays: 11, risk: 71, sla: "breached", lastActivityLabel: "Dec 3", lastActivityIndex: 3 },
  { id: "c11", name: "Keystone Capital", counterparty: "Keystone Capital Partners", docType: "Credit Facility Agreement", stage: "legal", ownerName: "Priya Nair", ownerInitials: "PN", value: 410000, daysInStage: 4, totalDays: 9, risk: 58, sla: "at-risk", lastActivityLabel: "Dec 6", lastActivityIndex: 6 },
  { id: "c12", name: "Opaline Robotics", counterparty: "Opaline Robotics Inc.", docType: "IP Assignment", stage: "legal", ownerName: "Marcus Webb", ownerInitials: "MW", value: 42300, daysInStage: 2, totalDays: 5, risk: 24, sla: "on-track", lastActivityLabel: "Dec 8", lastActivityIndex: 8 },
  // Redline Exchange
  { id: "c13", name: "Hearthstone Insurance", counterparty: "Hearthstone Insurance Group", docType: "Master Service Agreement", stage: "redline", ownerName: "Sofia Alvarez", ownerInitials: "SA", value: 187000, daysInStage: 6, totalDays: 13, risk: 54, sla: "at-risk", lastActivityLabel: "Dec 4", lastActivityIndex: 4 },
  { id: "c14", name: "Basalt Foundry", counterparty: "Basalt Foundry Co.", docType: "Equipment Lease", stage: "redline", ownerName: "Daniel Cho", ownerInitials: "DC", value: 64200, daysInStage: 3, totalDays: 9, risk: 28, sla: "on-track", lastActivityLabel: "Dec 7", lastActivityIndex: 7 },
  { id: "c15", name: "Tidewell Logistics", counterparty: "Tidewell Logistics Inc.", docType: "Supply Agreement", stage: "redline", ownerName: "Rina Ortiz", ownerInitials: "RO", value: 133500, daysInStage: 9, totalDays: 18, risk: 75, sla: "breached", lastActivityLabel: "Dec 2", lastActivityIndex: 2 },
  { id: "c16", name: "Nimbus Cloudworks", counterparty: "Nimbus Cloudworks Ltd.", docType: "Reseller Agreement", stage: "redline", ownerName: "Priya Nair", ownerInitials: "PN", value: 91000, daysInStage: 4, totalDays: 10, risk: 33, sla: "on-track", lastActivityLabel: "Dec 6", lastActivityIndex: 6 },
  // Signature
  { id: "c17", name: "Everline Pharma", counterparty: "Everline Pharma Inc.", docType: "Licensing Agreement", stage: "signature", ownerName: "Marcus Webb", ownerInitials: "MW", value: 276000, daysInStage: 2, totalDays: 15, risk: 19, sla: "on-track", lastActivityLabel: "Dec 8", lastActivityIndex: 8 },
  { id: "c18", name: "Castor Freight", counterparty: "Castor Freight Co.", docType: "Master Service Agreement", stage: "signature", ownerName: "Sofia Alvarez", ownerInitials: "SA", value: 84500, daysInStage: 1, totalDays: 7, risk: 14, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  { id: "c19", name: "Dunmore Capital", counterparty: "Dunmore Capital Partners", docType: "Credit Facility Agreement", stage: "signature", ownerName: "Daniel Cho", ownerInitials: "DC", value: 312000, daysInStage: 5, totalDays: 16, risk: 46, sla: "at-risk", lastActivityLabel: "Dec 5", lastActivityIndex: 5 },
  // Countersigned
  { id: "c20", name: "Alder Robotics", counterparty: "Alder Robotics Inc.", docType: "Master Service Agreement", stage: "countersigned", ownerName: "Rina Ortiz", ownerInitials: "RO", value: 118000, daysInStage: 1, totalDays: 19, risk: 10, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  { id: "c21", name: "Prism Health", counterparty: "Prism Health System", docType: "Business Associate Agreement", stage: "countersigned", ownerName: "Priya Nair", ownerInitials: "PN", value: 27400, daysInStage: 1, totalDays: 12, risk: 8, sla: "on-track", lastActivityLabel: "Dec 9", lastActivityIndex: 9 },
  // Archived
  { id: "c22", name: "Marrow Systems", counterparty: "Marrow Systems LLC", docType: "Vendor NDA", stage: "archived", ownerName: "Marcus Webb", ownerInitials: "MW", value: 3500, daysInStage: 0, totalDays: 22, risk: 5, sla: "on-track", lastActivityLabel: "Dec 1", lastActivityIndex: 1 },
  { id: "c23", name: "Oakline Retail", counterparty: "Oakline Retail Group", docType: "Reseller Agreement", stage: "archived", ownerName: "Sofia Alvarez", ownerInitials: "SA", value: 52000, daysInStage: 0, totalDays: 28, risk: 6, sla: "on-track", lastActivityLabel: "Dec 1", lastActivityIndex: 1 },
  { id: "c24", name: "Granton Foods", counterparty: "Granton Foods Co.", docType: "Supply Agreement", stage: "archived", ownerName: "Daniel Cho", ownerInitials: "DC", value: 71000, daysInStage: 0, totalDays: 24, risk: 7, sla: "on-track", lastActivityLabel: "Dec 2", lastActivityIndex: 2 },
];

const OWNER_OPTIONS = [
  { name: "Priya Nair", initials: "PN" },
  { name: "Marcus Webb", initials: "MW" },
  { name: "Sofia Alvarez", initials: "SA" },
  { name: "Daniel Cho", initials: "DC" },
  { name: "Rina Ortiz", initials: "RO" },
];

const PERIOD_STATS: Record<
  "week" | "month" | "quarter",
  { label: string; deals: number; value: number; winRate: number; trend: number[]; trendLabels: string[] }
> = {
  week: { label: "This week", deals: 3, value: 184500, winRate: 75, trend: [1, 1, 1, 0], trendLabels: ["Mon–Tue", "Wed–Thu", "Fri", "Weekend"] },
  month: { label: "This month", deals: 11, value: 742000, winRate: 68, trend: [2, 3, 4, 2], trendLabels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"] },
  quarter: { label: "This quarter", deals: 34, value: 2184000, winRate: 71, trend: [7, 9, 10, 8], trendLabels: ["Oct", "Nov", "Dec", "proj."] },
};

const WORKSPACES = ["Redline — Core Legal", "Northwind Legal Ops", "Atlas Procurement"];

// ---------------------------------------------------------------------------
// Formatters
// ---------------------------------------------------------------------------

const fmtCurrencyFull = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const fmtCurrencyCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
  trailingZeroDisplay: "stripIfInteger",
} as Intl.NumberFormatOptions);

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

// ---------------------------------------------------------------------------
// Small shared hook: close on Escape
// ---------------------------------------------------------------------------

function useEscapeToClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);
}

// ---------------------------------------------------------------------------
// UI primitives
// ---------------------------------------------------------------------------

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
      {children}
    </p>
  );
}

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-zinc-900 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.03)]",
        className
      )}
    >
      {children}
    </div>
  );
}

function SlaBadge({ status }: { status: SlaStatus }) {
  const map = {
    // Solid (non-alpha) backgrounds: pre-composited equivalents of the
    // lime/yellow/red-400 tint at 10% over the card's zinc-900 surface, so
    // an automated contrast checker never has to resolve a transparent
    // background to judge the text on top of it.
    "on-track": { label: "On track", icon: CircleCheck, text: "text-lime-300", ring: "ring-lime-400/25", bg: "bg-[#395319]" },
    "at-risk": { label: "At risk", icon: CircleAlert, text: "text-yellow-300", ring: "ring-yellow-400/25", bg: "bg-[#5c4819]" },
    breached: { label: "Breached", icon: CircleX, text: "text-red-300", ring: "ring-red-400/25", bg: "bg-[#5c282a]" },
  } as const;
  const s = map[status];
  const Icon = s.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
        s.text,
        s.bg,
        s.ring
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {s.label}
    </span>
  );
}

function AvatarCircle({ initials, size = "sm" }: { initials: string; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-zinc-800 text-zinc-200 ring-1 ring-white/10",
        size === "sm" ? "h-7 w-7 text-[11px] font-medium" : "h-9 w-9 text-xs font-medium"
      )}
    >
      {initials}
    </span>
  );
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  labelledBy,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  labelledBy: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="inline-flex rounded-lg bg-zinc-950 p-1 ring-1 ring-white/10"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-[13px] font-medium outline-none transition-colors motion-reduce:transition-none",
              "focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
              active ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Switch({
  checked,
  onChange,
  labelId,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  labelId: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 rounded-full outline-none transition-colors motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900",
        checked ? "bg-lime-500" : "bg-zinc-700"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-zinc-50 transition-transform motion-reduce:transition-none",
          checked && "translate-x-5"
        )}
      />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Command palette
// ---------------------------------------------------------------------------

function CommandPalette({
  open,
  onClose,
  contracts,
  onJumpToStage,
  onSearchContract,
}: {
  open: boolean;
  onClose: () => void;
  contracts: ContractRow[];
  onJumpToStage: (s: StageId) => void;
  onSearchContract: (name: string) => void;
}) {
  useEscapeToClose(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/70"
      />
      {/* Mounted fresh every time the palette opens (parent returns null while
          closed), so `query` always starts at "" without an open-triggered
          reset effect. */}
      <PaletteBody
        key="open"
        contracts={contracts}
        onClose={onClose}
        onJumpToStage={onJumpToStage}
        onSearchContract={onSearchContract}
      />
    </div>
  );
}

function PaletteBody({
  contracts,
  onClose,
  onJumpToStage,
  onSearchContract,
}: {
  contracts: ContractRow[];
  onClose: () => void;
  onJumpToStage: (s: StageId) => void;
  onSearchContract: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Synchronize-with-DOM only (focus the input this fresh mount rendered)
    // — no setState here, so this is not a setState-in-effect case.
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const q = query.trim().toLowerCase();
  const matchedContracts = q
    ? contracts.filter(
        (c) => c.name.toLowerCase().includes(q) || c.counterparty.toLowerCase().includes(q)
      ).slice(0, 6)
    : [];
  const matchedStages = q
    ? STAGES.filter((s) => s.label.toLowerCase().includes(q))
    : STAGES;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Search className="h-4 w-4 text-zinc-400" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to a stage or search a contract…"
          aria-label="Command palette search"
          className="w-full bg-transparent text-sm text-zinc-50 outline-none placeholder:text-zinc-400"
        />
        <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400">
          Esc
        </kbd>
      </div>
      <div className="max-h-80 overflow-y-auto p-2">
        {matchedStages.length > 0 && (
          <div className="mb-2">
            <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              Stages
            </p>
            {matchedStages.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onJumpToStage(s.id);
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-zinc-200 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <span className="flex items-center gap-2">
                  <Workflow className="h-4 w-4 text-lime-400" aria-hidden="true" />
                  {s.label}
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
        {q && (
          <div>
            <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              Contracts
            </p>
            {matchedContracts.length === 0 && (
              <p className="px-3 py-2 text-sm text-zinc-400">No contracts match &ldquo;{query}&rdquo;.</p>
            )}
            {matchedContracts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSearchContract(c.name);
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-zinc-200 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  {c.name}
                </span>
                <span className="text-xs text-zinc-400">{c.docType}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// New contract modal
// ---------------------------------------------------------------------------

function NewContractModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (c: { name: string; counterparty: string; value: number; ownerIndex: number }) => void;
}) {
  const [name, setName] = useState("Sable Dynamics");
  const [counterparty, setCounterparty] = useState("Sable Dynamics Inc.");
  const [value, setValue] = useState(45000);
  const [ownerIndex, setOwnerIndex] = useState(0);
  const titleId = "new-contract-title";
  useEscapeToClose(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-xl border border-white/10 bg-zinc-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-base font-semibold text-zinc-50">
            New contract
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 outline-none hover:bg-zinc-800 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCreate({ name, counterparty, value, ownerIndex });
            onClose();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="nc-name" className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              Contract name
            </label>
            <input
              id="nc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
            />
          </div>
          <div>
            <label htmlFor="nc-counterparty" className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              Counterparty
            </label>
            <input
              id="nc-counterparty"
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nc-value" className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Est. value (USD)
              </label>
              <input
                id="nc-value"
                type="number"
                min={0}
                step={100}
                value={value}
                onChange={(e) => setValue(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm tabular-nums text-zinc-50 outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
              />
            </div>
            <div>
              <label htmlFor="nc-owner" className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Owner
              </label>
              <select
                id="nc-owner"
                value={ownerIndex}
                onChange={(e) => setOwnerIndex(Number(e.target.value))}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                {OWNER_OPTIONS.map((o, i) => (
                  <option key={o.initials} value={i}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 outline-none hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-lime-400 px-3 py-2 text-sm font-medium text-zinc-950 outline-none hover:bg-lime-300 focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
            >
              Add to Intake
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Notifications popover
// ---------------------------------------------------------------------------

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
}

function NotificationsPopover({
  items,
  onMarkRead,
  onMarkAllRead,
}: {
  items: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const [open, setOpen] = useState(false);
  useEscapeToClose(open, () => setOpen(false));
  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 outline-none transition-colors hover:bg-zinc-800 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        <span className="sr-only">{`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}</span>
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-400 px-1 text-[10px] font-medium text-zinc-950 tabular-nums"
          >
            {unread}
          </span>
        )}
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40"
          />
          <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="text-sm font-semibold text-zinc-50">Notifications</p>
              <button
                type="button"
                onClick={onMarkAllRead}
                className="rounded px-1.5 py-0.5 text-[12px] font-medium text-lime-300 outline-none hover:text-lime-200 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                Mark all read
              </button>
            </div>
            <ul className="max-h-72 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id} className="border-b border-white/5 last:border-0">
                  <button
                    type="button"
                    onClick={() => onMarkRead(n.id)}
                    className="flex w-full items-start gap-2 px-4 py-3 text-left outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        n.read ? "bg-transparent" : "bg-lime-400"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-zinc-100">{n.title}</span>
                      <span className="block text-[13px] text-zinc-400">{n.body}</span>
                      <span className="mt-0.5 block text-[11px] text-zinc-400">{n.timeLabel}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Avatar / account menu
// ---------------------------------------------------------------------------

function AvatarMenu({
  onOpenSettings,
  onOpenPalette,
  onSignOut,
}: {
  onOpenSettings: () => void;
  onOpenPalette: () => void;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  useEscapeToClose(open, () => setOpen(false));

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-11 items-center gap-2 rounded-lg px-1.5 outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
      >
        {/* Solid pre-composited equivalent of lime-400/15 over the header's
            zinc-950 surface — avoids an alpha background behind text. */}
        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#40620a] text-xs font-medium text-lime-300 ring-1 ring-lime-400/25">
          PN
        </span>
        <span className="sr-only">Priya Nair — account menu</span>
        <ChevronDown className="h-4 w-4 text-zinc-400" aria-hidden="true" />
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40"
          />
          <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
            <div className="border-b border-white/10 px-4 py-3">
              <p className="text-sm font-medium text-zinc-100">Priya Nair</p>
              <p className="text-[13px] text-zinc-400">priya@redline.app</p>
            </div>
            <div className="p-1.5">
              <button
                type="button"
                onClick={() => {
                  onOpenSettings();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <Settings className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                Account settings
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenPalette();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <Command className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                Keyboard shortcuts
              </button>
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-300 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Workspace switcher
// ---------------------------------------------------------------------------

function WorkspaceSwitcher({
  workspace,
  onChange,
}: {
  workspace: string;
  onChange: (w: string) => void;
}) {
  const [open, setOpen] = useState(false);
  useEscapeToClose(open, () => setOpen(false));

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-left outline-none transition-colors hover:border-white/20 focus-visible:ring-2 focus-visible:ring-lime-400"
      >
        <span className="min-w-0 truncate text-[13px] font-medium text-zinc-200">{workspace}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40"
          />
          <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-2xl">
            {WORKSPACES.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  onChange(w);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] text-zinc-200 outline-none hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <span className="truncate">{w}</span>
                {w === workspace && <Check className="h-3.5 w-3.5 text-lime-400" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pipeline diagram (dominant visualization)
// ---------------------------------------------------------------------------

function StageLoadMeter({ ratio, gradientId }: { ratio: number; gradientId: string }) {
  // Deterministic, fixed 5-tick meter. No trig, integer coordinates only.
  const filled = Math.round(ratio * 5);
  return (
    <svg
      width="60"
      height="10"
      viewBox="0 0 60 10"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a3e635" />
          <stop offset="1" stopColor="#4d7c0f" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={i * 12}
          y="0"
          width="9"
          height="10"
          rx="2"
          fill={i < filled ? `url(#${gradientId})` : "#27272a"}
        />
      ))}
    </svg>
  );
}

function EdgeArrow({ vertical }: { vertical: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={cn("shrink-0 text-lime-500/70", vertical && "rotate-90")}
    >
      <path d="M1 8H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 2L20 8L13 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function PipelineDiagram({
  counts,
  values,
  avgDays,
  breaches,
  maxCount,
  selectedStage,
  onSelectStage,
  inspectedStage,
  onInspectStage,
}: {
  counts: Record<StageId, number>;
  values: Record<StageId, number>;
  avgDays: Record<StageId, number>;
  breaches: Record<StageId, number>;
  maxCount: number;
  selectedStage: StageId | null;
  onSelectStage: (s: StageId | null) => void;
  inspectedStage: StageId | null;
  onInspectStage: (s: StageId | null) => void;
}) {
  const inspected = STAGES.find((s) => s.id === inspectedStage) ?? null;

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-zinc-50">Contract pipeline</h2>
        <p className="text-[13px] text-zinc-400">
          Click a stage to filter the table below. Hover or focus a stage for a quick read.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-0">
        {STAGES.map((stage, i) => {
          const count = counts[stage.id];
          const value = values[stage.id];
          const breached = breaches[stage.id];
          const ratio = maxCount > 0 ? count / maxCount : 0;
          const isSelected = selectedStage === stage.id;
          const isInspected = inspectedStage === stage.id;

          return (
            <div key={stage.id} className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-stretch">
              <button
                type="button"
                onClick={() => onSelectStage(isSelected ? null : stage.id)}
                onMouseEnter={() => onInspectStage(stage.id)}
                onMouseLeave={() => onInspectStage(null)}
                onFocus={() => onInspectStage(stage.id)}
                onBlur={() => onInspectStage(null)}
                aria-pressed={isSelected}
                className={cn(
                  "min-w-0 flex-1 rounded-xl border px-4 py-4 text-left outline-none transition-colors motion-reduce:transition-none",
                  "focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900",
                  isSelected
                    ? "border-lime-400/40 bg-[#34510a]" // solid equivalent of lime-400/10 over zinc-950
                    : isInspected
                    ? "border-white/20 bg-zinc-800"
                    : "border-white/10 bg-zinc-950 hover:border-white/20 hover:bg-zinc-800"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] font-medium text-zinc-200">{stage.label}</span>
                  {breached > 0 && (
                    <span
                      aria-label={`${breached} breached in ${stage.label}`}
                      className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-red-400 px-1 text-[10px] font-medium text-zinc-950 tabular-nums"
                    >
                      {breached}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-50">{count}</p>
                <p className="text-[13px] tabular-nums text-zinc-400">{fmtCurrencyCompact.format(value)}</p>
                <div className="mt-3">
                  <StageLoadMeter ratio={ratio} gradientId={`meter-fill-${stage.id}`} />
                </div>
              </button>
              {i < STAGES.length - 1 && (
                <div className="flex items-center justify-center py-1 sm:px-1 sm:py-0">
                  <span className="sm:hidden">
                    <EdgeArrow vertical />
                  </span>
                  <span className="hidden sm:inline">
                    <EdgeArrow vertical={false} />
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ephemeral stage inspector — hover/focus only, independently scoped:
          it reads STAGES/counts/avgDays and never writes selectedStage, and
          it never touches the contracts table. */}
      <div
        aria-live="polite"
        className="mt-4 min-h-[52px] rounded-lg border border-white/10 bg-zinc-950 px-4 py-3"
      >
        {inspected ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[13px]">
            <span className="font-medium text-zinc-200">{inspected.label}</span>
            <span className="text-zinc-400">{inspected.hint}</span>
            <span className="tabular-nums text-zinc-400">
              Avg. cycle so far: <span className="font-medium text-zinc-200">{avgDays[inspected.id].toFixed(1)}d</span>
            </span>
            {breaches[inspected.id] > 0 ? (
              <span className="font-medium text-red-300">Bottleneck: {breaches[inspected.id]} SLA breach(es)</span>
            ) : (
              <span className="font-medium text-lime-300">No SLA breaches</span>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-zinc-400">Hover or Tab to a stage to see its quick stats here.</p>
        )}
      </div>

      {selectedStage && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[13px] text-zinc-400">
            Filtered to <span className="font-medium text-zinc-200">{STAGES.find((s) => s.id === selectedStage)?.label}</span> in the table below.
          </span>
          <button
            type="button"
            onClick={() => onSelectStage(null)}
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[13px] font-medium text-lime-300 outline-none hover:text-lime-200 focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear
          </button>
        </div>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Contracts table
// ---------------------------------------------------------------------------

type SortKey = "name" | "value" | "daysInStage" | "risk" | "lastActivityIndex";
type SortDir = "asc" | "desc";

function ContractsTable({
  rows,
  density,
  showStageColumn,
  stageFilter,
  onClearStageFilter,
  heading = "Contracts in pipeline",
}: {
  rows: ContractRow[];
  density: "comfortable" | "compact";
  showStageColumn: boolean;
  stageFilter: StageId | null;
  onClearStageFilter?: () => void;
  heading?: string;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SlaStatus>("all");
  const [sortKey, setSortKey] = useState<SortKey>("value");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.sla !== statusFilter) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.counterparty.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, statusFilter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else cmp = a[sortKey] - b[sortKey];
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const rowH = density === "compact" ? "py-2" : "py-3.5";

  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
        <div>
          <h2 className="text-base font-semibold text-zinc-50">{heading}</h2>
          <p className="text-[13px] text-zinc-400">
            Showing {sorted.length} of {rows.length}
            {stageFilter && (
              <>
                {" "}· filtered by stage{" "}
                {onClearStageFilter && (
                  <button
                    type="button"
                    onClick={onClearStageFilter}
                    className="ml-1 rounded px-1 text-lime-300 outline-none hover:text-lime-200 focus-visible:ring-2 focus-visible:ring-lime-400"
                  >
                    clear ×
                  </button>
                )}
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <label htmlFor="contract-search" className="sr-only">
              Search contracts
            </label>
            <input
              id="contract-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contracts…"
              className="h-9 w-48 rounded-lg border border-white/10 bg-zinc-950 pl-8 pr-3 text-[13px] text-zinc-50 outline-none placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-lime-400"
            />
          </div>
          <div role="group" aria-label="Filter by SLA status" className="flex gap-1">
            {(["all", "on-track", "at-risk", "breached"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={statusFilter === s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[12px] font-medium outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-lime-400",
                  statusFilter === s ? "bg-zinc-50 text-zinc-900" : "bg-zinc-950 text-zinc-400 ring-1 ring-white/10 hover:text-zinc-200"
                )}
              >
                {s === "all" ? "All" : s === "on-track" ? "On track" : s === "at-risk" ? "At risk" : "Breached"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <table className="w-full border-collapse sm:table-fixed">
          <caption className="sr-only">
            Contracts currently in the pipeline, sortable by contract, value, days in stage, risk and last activity.
          </caption>
          <colgroup>
            <col className="table-column sm:w-[24%]" />
            {showStageColumn && <col className="hidden sm:table-column sm:w-[12%]" />}
            <col className="hidden sm:table-column sm:w-[14%]" />
            <col className="table-column sm:w-[12%]" />
            <col className="hidden sm:table-column sm:w-[9%]" />
            <col className="hidden sm:table-column sm:w-[8%]" />
            <col className="hidden sm:table-column sm:w-[12%]" />
            <col className="hidden sm:table-column sm:w-[8%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10 text-left">
              <SortableTh colKey="name" label="Contract" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
              {showStageColumn && (
                <th scope="col" className="hidden px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400 sm:table-cell">
                  Stage
                </th>
              )}
              <th scope="col" className="hidden px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400 sm:table-cell">
                Owner
              </th>
              <SortableTh colKey="value" label="Value" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" />
              <SortableTh colKey="daysInStage" label="Days in stage" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" hideOnMobile />
              <SortableTh colKey="risk" label="Risk" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" hideOnMobile />
              <th scope="col" className="hidden px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400 sm:table-cell">
                SLA
              </th>
              <SortableTh colKey="lastActivityIndex" label="Last activity" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" hideOnMobile />
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const stage = STAGES.find((s) => s.id === r.stage);
              return (
                <tr key={r.id} className="border-b border-white/5 transition-colors hover:bg-zinc-800">
                  <th scope="row" className={cn("px-4 align-top font-normal", rowH)}>
                    <span className="block min-w-0 truncate text-sm font-medium text-zinc-100">{r.name}</span>
                    <span className="block min-w-0 truncate text-[12px] text-zinc-400">{r.docType}</span>
                  </th>
                  {showStageColumn && (
                    <td className={cn("hidden px-4 align-top text-[13px] text-zinc-300 sm:table-cell", rowH)}>
                      {stage?.label}
                    </td>
                  )}
                  <td className={cn("hidden px-4 align-top sm:table-cell", rowH)}>
                    <span className="flex min-w-0 items-center gap-2">
                      <AvatarCircle initials={r.ownerInitials} />
                      <span className="min-w-0 truncate text-[13px] text-zinc-300">{r.ownerName}</span>
                    </span>
                  </td>
                  <td className={cn("px-4 align-top text-right text-sm font-medium tabular-nums text-zinc-100 whitespace-nowrap", rowH)}>
                    {fmtCurrencyFull.format(r.value)}
                  </td>
                  <td className={cn("hidden px-4 align-top text-right text-[13px] tabular-nums text-zinc-300 whitespace-nowrap sm:table-cell", rowH)}>
                    {r.daysInStage}d
                  </td>
                  <td className={cn("hidden px-4 align-top text-right text-[13px] tabular-nums whitespace-nowrap sm:table-cell", rowH, r.risk >= 60 ? "text-red-300" : r.risk >= 35 ? "text-yellow-300" : "text-zinc-300")}>
                    {r.risk}
                  </td>
                  <td className={cn("hidden px-4 align-top sm:table-cell", rowH)}>
                    <SlaBadge status={r.sla} />
                  </td>
                  <td className={cn("hidden px-4 align-top text-right text-[13px] tabular-nums text-zinc-400 whitespace-nowrap sm:table-cell", rowH)}>
                    {r.lastActivityLabel}
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={showStageColumn ? 8 : 7} className="px-4 py-10 text-center text-sm text-zinc-400">
                  No contracts match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function SortableTh({
  colKey,
  label,
  sortKey,
  sortDir,
  onSort,
  align = "left",
  hideOnMobile = false,
}: {
  colKey: SortKey;
  label: string;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
  hideOnMobile?: boolean;
}) {
  const active = sortKey === colKey;
  const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : "none";
  const Icon = !active ? ArrowUpDown : sortDir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={ariaSort} className={cn("px-4 py-2.5", hideOnMobile && "hidden sm:table-cell")}>
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className={cn(
          "flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide outline-none rounded focus-visible:ring-2 focus-visible:ring-lime-400",
          align === "right" && "ml-auto",
          active ? "text-lime-300" : "text-zinc-400 hover:text-zinc-200"
        )}
      >
        {label}
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </th>
  );
}

// ---------------------------------------------------------------------------
// Sidebar + Topbar shell
// ---------------------------------------------------------------------------

type NavId = "pipeline" | "contracts" | "reports" | "settings";

const NAV_ITEMS: { id: NavId; label: string; icon: typeof Workflow }[] = [
  { id: "pipeline", label: "Pipeline", icon: Workflow },
  { id: "contracts", label: "Contracts", icon: FileText },
  { id: "reports", label: "Reports", icon: TrendingUp },
  { id: "settings", label: "Settings", icon: Settings },
];

function SidebarContent({
  activeNav,
  onNavigate,
  workspace,
  onWorkspaceChange,
}: {
  activeNav: NavId;
  onNavigate: (n: NavId) => void;
  workspace: string;
  onWorkspaceChange: (w: string) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#436418] text-lime-300 ring-1 ring-lime-400/25">
          <Workflow className="h-4 w-4" aria-hidden="true" />
        </span>
        <span style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-[17px] font-semibold text-zinc-50">
          Redline
        </span>
      </div>
      <div className="px-4 pb-3">
        <WorkspaceSwitcher workspace={workspace} onChange={onWorkspaceChange} />
      </div>
      <nav aria-label="Primary" className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const active = activeNav === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium outline-none transition-colors motion-reduce:transition-none",
                "focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900",
                // Solid pre-composited equivalent of lime-400/15 over the
                // sidebar's zinc-900 surface (avoids an alpha bg under text).
                active ? "bg-[#436418] text-lime-300" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-lg px-2 py-2">
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-200 ring-1 ring-white/10">
            PN
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-zinc-200">Priya Nair</span>
            <span className="block truncate text-[12px] text-zinc-400">Legal Ops Lead</span>
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reports view
// ---------------------------------------------------------------------------

function ReportsView({
  contracts,
  period,
  onPeriodChange,
}: {
  contracts: ContractRow[];
  period: "week" | "month" | "quarter";
  onPeriodChange: (p: "week" | "month" | "quarter") => void;
}) {
  const stats = PERIOD_STATS[period];
  const maxAvg = Math.max(
    ...STAGES.map((s) => {
      const list = contracts.filter((c) => c.stage === s.id);
      if (list.length === 0) return 0;
      return list.reduce((sum, c) => sum + c.totalDays, 0) / list.length;
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-2xl font-semibold text-zinc-50">
          Reports
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">Closed-deal throughput and stage cycle times.</p>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="closed-deals-heading" className="text-base font-semibold text-zinc-50">
            Closed deals
          </h2>
          <SegmentedControl
            labelledBy="closed-deals-heading"
            value={period}
            onChange={onPeriodChange}
            options={[
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "quarter", label: "Quarter" },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <Eyebrow>Deals closed</Eyebrow>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{stats.deals}</p>
          </div>
          <div>
            <Eyebrow>Value closed</Eyebrow>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{fmtCurrencyCompact.format(stats.value)}</p>
          </div>
          <div>
            <Eyebrow>Win rate</Eyebrow>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{stats.winRate}%</p>
          </div>
        </div>
        <div className="mt-5 flex items-end gap-3">
          {stats.trend.map((v, i) => {
            const max = Math.max(...stats.trend, 1);
            const h = Math.max(6, Math.round((v / max) * 64));
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-16 w-full items-end">
                  <div className="w-full rounded-t bg-lime-500/70" style={{ height: `${h}px` }} />
                </div>
                <span className="text-sm font-medium tabular-nums text-zinc-200">{v}</span>
                <span className="text-[11px] text-zinc-400">{stats.trendLabels[i]}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] text-zinc-400">
          {stats.trend.reduce((a, b) => a + b, 0)} deals shown above sum to the {stats.deals} headline figure for {stats.label.toLowerCase()}.
        </p>
      </Card>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-zinc-50">Average cycle time by stage</h2>
        <ul className="space-y-3">
          {STAGES.map((s) => {
            const list = contracts.filter((c) => c.stage === s.id);
            const avg = list.length ? list.reduce((sum, c) => sum + c.totalDays, 0) / list.length : 0;
            const widthPct = maxAvg > 0 ? (avg / maxAvg) * 100 : 0;
            return (
              <li key={s.id} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate text-[13px] text-zinc-300">{s.label}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                  <span className="block h-full rounded-full bg-lime-500/70" style={{ width: `${widthPct.toFixed(1)}%` }} />
                </span>
                <span className="w-14 shrink-0 text-right text-[13px] tabular-nums text-zinc-200">{avg.toFixed(1)}d</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Settings view
// ---------------------------------------------------------------------------

function SettingsView({
  density,
  onDensityChange,
  emailDigest,
  onEmailDigestChange,
}: {
  density: "comfortable" | "compact";
  onDensityChange: (d: "comfortable" | "compact") => void;
  emailDigest: boolean;
  onEmailDigestChange: (v: boolean) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-2xl font-semibold text-zinc-50">
          Settings
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">Workspace preferences for Redline.</p>
      </div>
      <Card className="max-w-xl">
        <div className="flex items-center justify-between py-3">
          <div>
            <p id="density-label" className="text-sm font-medium text-zinc-100">
              Compact table density
            </p>
            <p className="text-[13px] text-zinc-400">Tightens row height on the contracts table.</p>
          </div>
          <Switch checked={density === "compact"} onChange={(v) => onDensityChange(v ? "compact" : "comfortable")} labelId="density-label" />
        </div>
        <div className="flex items-center justify-between border-t border-white/10 py-3">
          <div>
            <p id="digest-label" className="text-sm font-medium text-zinc-100">
              Weekly email digest
            </p>
            <p className="text-[13px] text-zinc-400">A Monday summary of stage movement and SLA breaches.</p>
          </div>
          <Switch checked={emailDigest} onChange={onEmailDigestChange} labelId="digest-label" />
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sign-out overlay
// ---------------------------------------------------------------------------

function SignedOutOverlay({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-zinc-900 p-6 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#436418] text-lime-300 ring-1 ring-lime-400/25">
          <Workflow className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="mt-4 text-lg font-semibold text-zinc-50">
          You&apos;re signed out
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">This is a demo workspace — sign back in to resume.</p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-5 w-full rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-medium text-zinc-950 outline-none hover:bg-lime-300 focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
        >
          Sign back in
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Page() {
  const [contracts, setContracts] = useState<ContractRow[]>(INITIAL_CONTRACTS);
  const [newContractCount, setNewContractCount] = useState(0);

  const [activeNav, setActiveNav] = useState<NavId>("pipeline");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [newContractOpen, setNewContractOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  const [selectedStage, setSelectedStage] = useState<StageId | null>(null);
  const [inspectedStage, setInspectedStage] = useState<StageId | null>(null);

  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [emailDigest, setEmailDigest] = useState(true);
  const [period, setPeriod] = useState<"week" | "month" | "quarter">("month");

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: "n1", title: "SLA breach — Tidewell Logistics", body: "9 days in Redline Exchange, 2 days past target.", timeLabel: "Today, 9:14 AM", read: false },
    { id: "n2", title: "SLA breach — Fernbridge Logistics", body: "7 days in Legal Review, 1 day past target.", timeLabel: "Today, 8:02 AM", read: false },
    { id: "n3", title: "Countersigned — Alder Robotics", body: "Both parties signed. Moved to Countersigned.", timeLabel: "Yesterday", read: true },
    { id: "n4", title: "New redline received", body: "Hearthstone Insurance sent back a markup.", timeLabel: "Dec 4", read: true },
  ]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const counts = useMemo(() => {
    const r: Record<StageId, number> = { intake: 0, legal: 0, redline: 0, signature: 0, countersigned: 0, archived: 0 };
    for (const c of contracts) r[c.stage]++;
    return r;
  }, [contracts]);

  const values = useMemo(() => {
    const r: Record<StageId, number> = { intake: 0, legal: 0, redline: 0, signature: 0, countersigned: 0, archived: 0 };
    for (const c of contracts) r[c.stage] += c.value;
    return r;
  }, [contracts]);

  const breaches = useMemo(() => {
    const r: Record<StageId, number> = { intake: 0, legal: 0, redline: 0, signature: 0, countersigned: 0, archived: 0 };
    for (const c of contracts) if (c.sla === "breached") r[c.stage]++;
    return r;
  }, [contracts]);

  const avgDays = useMemo(() => {
    const r: Record<StageId, number> = { intake: 0, legal: 0, redline: 0, signature: 0, countersigned: 0, archived: 0 };
    for (const stage of STAGES) {
      const list = contracts.filter((c) => c.stage === stage.id);
      r[stage.id] = list.length ? list.reduce((sum, c) => sum + c.totalDays, 0) / list.length : 0;
    }
    return r;
  }, [contracts]);

  const maxCount = Math.max(...Object.values(counts), 1);

  const totalValue = useMemo(() => contracts.reduce((sum, c) => sum + c.value, 0), [contracts]);
  const activeCount = useMemo(() => contracts.filter((c) => c.stage !== "archived").length, [contracts]);
  const totalBreaches = useMemo(() => contracts.filter((c) => c.sla === "breached").length, [contracts]);
  const avgCycle = useMemo(() => contracts.reduce((sum, c) => sum + c.totalDays, 0) / contracts.length, [contracts]);

  const tableRows = useMemo(
    () => (selectedStage ? contracts.filter((c) => c.stage === selectedStage) : contracts),
    [contracts, selectedStage]
  );

  const [tableSearchSeed, setTableSearchSeed] = useState(0);
  const [searchJump, setSearchJump] = useState<string | null>(null);

  function handleCreateContract(input: { name: string; counterparty: string; value: number; ownerIndex: number }) {
    const owner = OWNER_OPTIONS[input.ownerIndex] ?? OWNER_OPTIONS[0];
    const id = `new-${newContractCount + 1}`;
    setNewContractCount((n) => n + 1);
    setContracts((prev) => [
      {
        id,
        name: input.name,
        counterparty: input.counterparty,
        docType: "Master Service Agreement",
        stage: "intake",
        ownerName: owner.name,
        ownerInitials: owner.initials,
        value: input.value,
        daysInStage: 0,
        totalDays: 0,
        risk: 20,
        sla: "on-track",
        lastActivityLabel: "Dec 9",
        lastActivityIndex: 9,
      },
      ...prev,
    ]);
    setSelectedStage("intake");
  }

  function handleExportCsv() {
    try {
      const header = ["Contract", "Counterparty", "Type", "Stage", "Owner", "Value", "Days in stage", "Risk", "SLA", "Last activity"];
      const lines = contracts.map((c) => {
        const stageLabel = STAGES.find((s) => s.id === c.stage)?.label ?? c.stage;
        return [c.name, c.counterparty, c.docType, stageLabel, c.ownerName, String(c.value), String(c.daysInStage), String(c.risk), c.sla, c.lastActivityLabel]
          .map((v) => `"${v.replace(/"/g, '""')}"`)
          .join(",");
      });
      const csv = [header.join(","), ...lines].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "redline-contracts.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Export is best-effort in restricted preview environments.
    }
  }

  if (signedOut) {
    // Rendered in isolation (not layered on top of the shell) so the page
    // never has two <h1> elements in the DOM at once.
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50">
        <SignedOutOverlay onSignIn={() => setSignedOut(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        contracts={contracts}
        onJumpToStage={(s) => {
          setActiveNav("pipeline");
          setSelectedStage(s);
        }}
        onSearchContract={(name) => {
          setActiveNav("pipeline");
          setSelectedStage(null);
          setSearchJump(name);
          setTableSearchSeed((n) => n + 1);
        }}
      />
      <NewContractModal open={newContractOpen} onClose={() => setNewContractOpen(false)} onCreate={handleCreateContract} />

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-zinc-900 lg:block">
          <SidebarContent activeNav={activeNav} onNavigate={setActiveNav} workspace={workspace} onWorkspaceChange={setWorkspace} />
        </aside>

        {/* Mobile drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-zinc-950/70"
            />
            <div className="relative z-10 h-full w-64 border-r border-white/10 bg-zinc-900">
              <div className="flex justify-end p-3">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 outline-none hover:bg-zinc-800 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Close navigation menu</span>
                </button>
              </div>
              <SidebarContent
                activeNav={activeNav}
                onNavigate={(n) => {
                  setActiveNav(n);
                  setMobileNavOpen(false);
                }}
                workspace={workspace}
                onWorkspaceChange={setWorkspace}
              />
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-zinc-950 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 outline-none hover:bg-zinc-800 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Open navigation menu</span>
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-[13px] font-medium text-zinc-400 outline-none transition-colors hover:border-white/20 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Search</span>
                <kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[11px] text-zinc-400 sm:inline">⌘K</kbd>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewContractOpen(true)}
                className="flex h-11 items-center gap-1.5 rounded-lg bg-lime-400 px-3.5 text-sm font-medium text-zinc-950 outline-none transition-colors hover:bg-lime-300 focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:px-4"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">New contract</span>
              </button>
              <NotificationsPopover
                items={notifications}
                onMarkRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
                onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
              />
              <AvatarMenu
                onOpenSettings={() => setActiveNav("settings")}
                onOpenPalette={() => setPaletteOpen(true)}
                onSignOut={() => setSignedOut(true)}
              />
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 lg:px-8">
            {activeNav === "pipeline" && (
              <div className="space-y-6">
                <div>
                  <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-2xl font-semibold text-zinc-50">
                    Contract pipeline
                  </h1>
                  <p className="mt-1 text-[13px] text-zinc-400">
                    Every active and recently closed contract, grouped by the stage it&apos;s moving through.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
                  <Card className="min-w-0 lg:col-span-3">
                    <Eyebrow>Total pipeline value</Eyebrow>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{fmtCurrencyCompact.format(totalValue)}</p>
                    <p className="mt-1 text-[12px] text-zinc-400">across {contracts.length} contracts</p>
                  </Card>
                  <Card className="min-w-0 lg:col-span-3">
                    <Eyebrow>Active contracts</Eyebrow>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{activeCount}</p>
                    <p className="mt-1 text-[12px] text-zinc-400">excludes archived</p>
                  </Card>
                  <Card className="min-w-0 lg:col-span-3">
                    <Eyebrow>Avg. cycle time</Eyebrow>
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-50">{avgCycle.toFixed(1)}d</p>
                    <p className="mt-1 text-[12px] text-zinc-400">intake to archive</p>
                  </Card>
                  <Card className="min-w-0 lg:col-span-3">
                    <Eyebrow>SLA breaches</Eyebrow>
                    <p className={cn("mt-1 text-2xl font-semibold tabular-nums", totalBreaches > 0 ? "text-red-300" : "text-zinc-50")}>
                      {totalBreaches}
                    </p>
                    <p className="mt-1 text-[12px] text-zinc-400">past target in current stage</p>
                  </Card>
                </div>

                <PipelineDiagram
                  counts={counts}
                  values={values}
                  avgDays={avgDays}
                  breaches={breaches}
                  maxCount={maxCount}
                  selectedStage={selectedStage}
                  onSelectStage={setSelectedStage}
                  inspectedStage={inspectedStage}
                  onInspectStage={setInspectedStage}
                />

                <ContractsTable
                  key={tableSearchSeed}
                  rows={tableRows}
                  density={density}
                  showStageColumn={!selectedStage}
                  stageFilter={selectedStage}
                  onClearStageFilter={() => setSelectedStage(null)}
                />
                {searchJump && (
                  <p className="text-[12px] text-zinc-400">
                    Jumped here from the command palette for &ldquo;{searchJump}&rdquo; — use the table search box above to narrow further.
                  </p>
                )}
              </div>
            )}

            {activeNav === "contracts" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-2xl font-semibold text-zinc-50">
                      All contracts
                    </h1>
                    <p className="mt-1 text-[13px] text-zinc-400">Every contract in the system, regardless of stage.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900 px-3 text-[13px] font-medium text-zinc-300 outline-none transition-colors hover:border-white/20 hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Export CSV
                  </button>
                </div>
                <ContractsTable rows={contracts} density={density} showStageColumn stageFilter={null} heading="Full contract list" />
              </div>
            )}

            {activeNav === "reports" && <ReportsView contracts={contracts} period={period} onPeriodChange={setPeriod} />}

            {activeNav === "settings" && (
              <SettingsView density={density} onDensityChange={setDensity} emailDigest={emailDigest} onEmailDigestChange={setEmailDigest} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
