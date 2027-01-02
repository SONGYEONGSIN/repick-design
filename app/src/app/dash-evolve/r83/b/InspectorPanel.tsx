"use client";

import { useState } from "react";
import { FileDiff, PinOff, ShieldAlert, ShieldCheck, TriangleAlert, UserCheck, type LucideIcon } from "lucide-react";
import { approversFor, filesFor, riskTier, RISK_TIER_LABEL, STAGES, type ChangeCard } from "./data";
import { FOCUS_RING, formatSigned } from "./lib";
import { Badge, Card, type Tone } from "./components";

const RISK_ICON: Record<"low" | "medium" | "high", LucideIcon> = {
  low: ShieldCheck,
  medium: TriangleAlert,
  high: ShieldAlert,
};
const RISK_TONE: Record<"low" | "medium" | "high", Tone> = { low: "low", medium: "medium", high: "high" };

type TabId = "overview" | "diff" | "approvals";
const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "diff", label: "Diff" },
  { id: "approvals", label: "Approvals" },
];

/**
 * Scope ① of the selection fan-out: this panel only ever reflects the one
 * card that was explicitly pinned on the board (via the pin button on a
 * card, never from hovering a column header — see Board.tsx for scope ②,
 * which is fully local, ephemeral state that never reaches this component).
 */
export default function InspectorPanel({ card, onUnpin }: { card: ChangeCard | null; onUnpin: () => void }) {
  const [tab, setTab] = useState<TabId>("overview");

  if (!card) {
    return (
      <Card className="min-w-0 p-5 sm:p-6">
        <h2 className="text-sm font-bold text-zinc-50">Change inspector</h2>
        <p className="mt-2 text-sm font-normal text-zinc-400">Pin a card on the board to inspect its risk, diff and approvals here.</p>
      </Card>
    );
  }

  const tier = riskTier(card.riskScore);
  const RiskIcon = RISK_ICON[tier];
  const stageLabel = STAGES.find((s) => s.id === card.stage)?.label ?? card.stage;
  const approvers = approversFor(card);

  return (
    <Card className="min-w-0 p-5 sm:p-6">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">Pinned</span>
          <h2 className="mt-1 truncate text-sm font-bold text-zinc-50" title={card.title}>
            {card.title}
          </h2>
          <p className="truncate text-xs font-normal text-zinc-400">
            {card.id} · {card.service} · {stageLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={onUnpin}
          aria-label={`Unpin ${card.id} and close the inspector`}
          className={`${FOCUS_RING} flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-100`}
        >
          <PinOff className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div role="tablist" aria-label="Change detail" className="mt-4 inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-zinc-950 p-0.5">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`tabpanel-${t.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(t.id)}
              className={`${FOCUS_RING} h-8 rounded-md px-3 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
                active ? "bg-rose-500/15 text-rose-300" : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div id="tabpanel-overview" role="tabpanel" aria-labelledby="tab-overview" hidden={tab !== "overview"} className="mt-4 flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={RISK_TONE[tier]} icon={RiskIcon}>
              {RISK_TIER_LABEL[tier]} <span className="tabular-nums">({card.riskScore})</span>
            </Badge>
            <Badge tone="neutral">{card.env === "production" ? "Production" : "Staging"}</Badge>
            <Badge tone="neutral">{card.changeType}</Badge>
            {card.blocked ? (
              <Badge tone="high" icon={TriangleAlert}>
                Blocked
              </Badge>
            ) : null}
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            <div>
              <dt className="font-medium uppercase tracking-wide text-zinc-400">Window</dt>
              <dd className="mt-0.5 font-normal text-zinc-200">{card.windowLabel}</dd>
            </div>
            <div>
              <dt className="font-medium uppercase tracking-wide text-zinc-400">Commits</dt>
              <dd className="mt-0.5 font-normal tabular-nums text-zinc-200">{card.commitCount}</dd>
            </div>
          </dl>
          {card.revertReason ? (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Revert reason</p>
              <p className="mt-1 text-sm font-normal leading-relaxed text-zinc-300">{card.revertReason}</p>
            </div>
          ) : null}
      </div>

      <div id="tabpanel-diff" role="tabpanel" aria-labelledby="tab-diff" hidden={tab !== "diff"} className="mt-4 flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-4">
            <p className="text-sm font-normal text-zinc-300">
              <span className="font-bold tabular-nums text-emerald-300">{formatSigned(card.diffAdded)}</span> added
            </p>
            <p className="text-sm font-normal text-zinc-300">
              <span className="font-bold tabular-nums text-red-300">{formatSigned(-card.diffRemoved)}</span> removed
            </p>
          </div>
          <ul className="flex min-w-0 flex-col gap-1.5">
            {filesFor(card).map((file) => (
              <li key={file} className="flex min-w-0 items-center gap-1.5 text-xs font-normal text-zinc-400">
                <FileDiff className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate font-mono">{file}</span>
              </li>
            ))}
          </ul>
      </div>

      <div id="tabpanel-approvals" role="tabpanel" aria-labelledby="tab-approvals" hidden={tab !== "approvals"} className="mt-4 flex min-w-0 flex-col gap-2">
          <p className="text-xs font-normal text-zinc-400">
            <span className="tabular-nums">
              {card.approvalsGranted}/{card.approvalsRequired}
            </span>{" "}
            approvals recorded
          </p>
          <ul className="flex min-w-0 flex-col gap-1.5">
            {approvers.map((a) => (
              <li key={a.name} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-white/10 px-2.5 py-2 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-zinc-200">
                    {a.initials}
                  </span>
                  <span className="min-w-0 truncate font-normal text-zinc-200">{a.name}</span>
                </span>
                {a.approved ? (
                  <Badge tone="low" icon={UserCheck}>
                    Approved
                  </Badge>
                ) : (
                  <Badge tone="neutral">Pending</Badge>
                )}
              </li>
            ))}
          </ul>
      </div>
    </Card>
  );
}
