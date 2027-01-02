"use client";

import { useRef, useState } from "react";
import {
  CalendarClock,
  GitCommitHorizontal,
  Inbox,
  MoveRight,
  Pin,
  PinOff,
  Rocket,
  RotateCcw,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { AUTHORS, riskTier, RISK_TIER_LABEL, STAGES, type ChangeCard, type StageId } from "./data";
import { average, FOCUS_RING, formatDuration, formatSigned } from "./lib";
import { Badge, Popover, PopoverItem, type Tone } from "./components";

const STAGE_ICON: Record<StageId, LucideIcon> = {
  proposed: Inbox,
  review: SearchCheck,
  scheduled: CalendarClock,
  applying: Rocket,
  verified: ShieldCheck,
  reverted: RotateCcw,
};

const RISK_ICON: Record<"low" | "medium" | "high", LucideIcon> = {
  low: ShieldCheck,
  medium: TriangleAlert,
  high: ShieldAlert,
};

const RISK_TONE: Record<"low" | "medium" | "high", Tone> = { low: "low", medium: "medium", high: "high" };

export default function Board({
  changes,
  pinnedId,
  onPin,
  onMove,
}: {
  changes: ChangeCard[];
  pinnedId: string | null;
  onPin: (id: string | null) => void;
  onMove: (id: string, stage: StageId) => void;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {STAGES.map((stage) => {
        const cards = changes.filter((c) => c.stage === stage.id);
        return (
          <BoardColumn key={stage.id} stageId={stage.id} label={stage.label} description={stage.description} cards={cards} pinnedId={pinnedId} onPin={onPin} onMove={onMove} />
        );
      })}
    </div>
  );
}

function BoardColumn({
  stageId,
  label,
  description,
  cards,
  pinnedId,
  onPin,
  onMove,
}: {
  stageId: StageId;
  label: string;
  description: string;
  cards: ChangeCard[];
  pinnedId: string | null;
  onPin: (id: string | null) => void;
  onMove: (id: string, stage: StageId) => void;
}) {
  const Icon = STAGE_ICON[stageId];
  const [showTip, setShowTip] = useState(false);
  const tooltipId = `col-tip-${stageId}`;
  const dwellLabel = formatDuration(average(cards.map((c) => c.updatedMinutesAgo)) || 0);

  return (
    <section aria-labelledby={`col-${stageId}`} className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-zinc-900/60">
      <div className="relative border-b border-white/10 px-3 py-2.5">
        <button
          type="button"
          aria-describedby={showTip ? tooltipId : undefined}
          onMouseEnter={() => setShowTip(true)}
          onMouseLeave={() => setShowTip(false)}
          onFocus={() => setShowTip(true)}
          onBlur={() => setShowTip(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowTip(false);
          }}
          className={`${FOCUS_RING} flex min-w-0 w-full items-center gap-2 rounded-md text-left`}
        >
          <Icon size={14} aria-hidden="true" className="shrink-0 text-rose-400" />
          <h2 id={`col-${stageId}`} className="min-w-0 flex-1 truncate text-sm font-bold text-zinc-50">
            {label}
          </h2>
          <span className="shrink-0 rounded-full bg-white/5 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-zinc-50">{cards.length}</span>
        </button>
        {showTip ? (
          <div
            role="tooltip"
            id={tooltipId}
            className="absolute left-3 top-full z-10 mt-1.5 w-max max-w-[220px] rounded-md border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs font-normal text-zinc-300 shadow-lg"
          >
            {cards.length} change{cards.length === 1 ? "" : "s"} in this lane · median time in lane {dwellLabel}
          </div>
        ) : null}
        <p className="mt-1 truncate text-[11px] font-normal text-zinc-400">{description}</p>
      </div>

      <ul className="flex min-h-[72px] flex-col gap-2.5 overflow-y-auto px-2.5 py-2.5 [scrollbar-width:thin]" style={{ maxHeight: "600px" }}>
        {cards.length === 0 ? (
          <li className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-xs font-normal text-zinc-400">Nothing here right now.</li>
        ) : (
          cards.map((card) => (
            <ChangeCardItem key={card.id} card={card} pinned={pinnedId === card.id} onPin={onPin} onMove={onMove} />
          ))
        )}
      </ul>
    </section>
  );
}

function ChangeCardItem({
  card,
  pinned,
  onPin,
  onMove,
}: {
  card: ChangeCard;
  pinned: boolean;
  onPin: (id: string | null) => void;
  onMove: (id: string, stage: StageId) => void;
}) {
  const tier = riskTier(card.riskScore);
  const RiskIcon = RISK_ICON[tier];
  const condensed = card.stage === "reverted";
  const author = AUTHORS[card.authorIdx];

  return (
    <li className={`min-w-0 rounded-xl border p-2.5 ${pinned ? "border-rose-400/50 bg-rose-500/[0.06]" : "border-white/10 bg-zinc-950/40"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            {pinned ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                <Pin className="h-2.5 w-2.5" aria-hidden="true" /> Pinned
              </span>
            ) : null}
            <span className="truncate text-[11px] font-medium tabular-nums text-zinc-400">{card.id}</span>
          </div>
          <h3 className="mt-0.5 truncate text-[13px] font-medium text-zinc-100" title={card.title}>
            {card.title}
          </h3>
        </div>
        <button
          type="button"
          aria-pressed={pinned}
          onClick={() => onPin(pinned ? null : card.id)}
          aria-label={pinned ? `Unpin ${card.id} from the detail panel` : `Pin ${card.id} to the detail panel`}
          className={`${FOCUS_RING} flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
            pinned ? "text-rose-300 hover:bg-rose-500/10" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
          }`}
        >
          {pinned ? <PinOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Pin className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      </div>

      <p className="mt-1.5 truncate text-xs font-normal text-zinc-400">{card.service}</p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge tone={RISK_TONE[tier]} icon={RiskIcon}>
          {RISK_TIER_LABEL[tier]} <span className="tabular-nums">({card.riskScore})</span>
        </Badge>
        <Badge tone="neutral">{card.env === "production" ? "Prod" : "Staging"}</Badge>
        {card.blocked ? (
          <Badge tone="high" icon={TriangleAlert}>
            Blocked
          </Badge>
        ) : null}
      </div>

      {condensed ? (
        <p className="mt-2 text-xs font-normal leading-relaxed text-zinc-300">{card.revertReason}</p>
      ) : (
        <>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-normal text-zinc-400">
            <span className="flex items-center gap-1 tabular-nums">
              <GitCommitHorizontal size={12} aria-hidden="true" />
              {card.commitCount} commit{card.commitCount === 1 ? "" : "s"}
            </span>
            <span className="tabular-nums">
              {formatSigned(card.diffAdded)} / {formatSigned(-card.diffRemoved)}
            </span>
            <span className="flex items-center gap-1 tabular-nums">
              <UserCheck size={12} aria-hidden="true" />
              {card.approvalsGranted}/{card.approvalsRequired} approvals
            </span>
          </div>

          {typeof card.percentApplied === "number" ? (
            <div className="mt-2">
              <div
                role="progressbar"
                aria-valuenow={card.percentApplied}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${card.id} apply progress`}
                className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
              >
                <div className="h-full rounded-full bg-rose-400" style={{ width: `${card.percentApplied}%` }} />
              </div>
              <p className="mt-1 text-[11px] font-normal tabular-nums text-zinc-400">{card.percentApplied}% applied</p>
            </div>
          ) : null}
        </>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-normal text-zinc-400">
          <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold text-zinc-200">
            {author.initials}
          </span>
          <span className="min-w-0 truncate">{card.updatedLabel}</span>
        </span>
        <MoveMenu card={card} onMove={onMove} />
      </div>
    </li>
  );
}

function MoveMenu({ card, onMove }: { card: ChangeCard; onMove: (id: string, stage: StageId) => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const otherStages = STAGES.filter((s) => s.id !== card.stage);

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Move ${card.id} to a different stage`}
        className={`${FOCUS_RING} flex h-7 items-center gap-1 rounded-md border border-white/10 px-2 text-[11px] font-medium text-zinc-300 hover:bg-white/5`}
      >
        <MoveRight className="h-3 w-3" aria-hidden="true" />
        Move
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} label={`Move ${card.id}`} align="end">
        {otherStages.map((s) => (
          <PopoverItem
            key={s.id}
            onClick={() => {
              onMove(card.id, s.id);
              setOpen(false);
            }}
          >
            Move to {s.label}
          </PopoverItem>
        ))}
      </Popover>
    </div>
  );
}
