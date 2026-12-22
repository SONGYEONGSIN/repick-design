"use client";

import { AlertTriangle, Info, Users, X } from "lucide-react";
import { campaignById, campaignStatus, CHANNEL_META, compactNumber, formatDayRange, pct, STATUS_META } from "./data";
import { BORDER, cx, FOCUS, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG } from "./tokens";
import { Badge, Card, CardHead, CHANNEL_ICONS, STATUS_ICONS } from "./ui";

// Reads only the click-driven pinnedId (set by clicking a Gantt row, or by ⌘K). It persists until
// cleared and never reacts to hover/focus — DeliverabilityStrip is the component that does that,
// off a completely separate id it never shares with this one.
export default function CampaignDetailPanel({ pinnedId, onClear }: { pinnedId: string | null; onClear: () => void }) {
  const campaign = pinnedId ? campaignById(pinnedId) : undefined;

  if (!campaign) {
    return (
      <Card className="flex h-full flex-col items-start justify-center gap-1.5 text-left">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-400">
          <Info size={16} aria-hidden="true" />
        </span>
        <p className={cx("text-sm font-medium", TEXT_STRONG)}>No campaign pinned</p>
        <p className={cx("text-xs font-normal leading-relaxed", TEXT_MUTED)}>Click any row in the send calendar, or pick one from &#8984;K search, to pin its full detail here.</p>
      </Card>
    );
  }

  const status = campaignStatus(campaign);
  const ChannelIcon = CHANNEL_ICONS[CHANNEL_META[campaign.channel].iconKey];
  const StatusIcon = STATUS_ICONS[STATUS_META[status].iconKey];

  return (
    <Card>
      <CardHead
        title="Campaign detail"
        Icon={ChannelIcon}
        action={
          <button type="button" onClick={onClear} aria-label="Clear pinned campaign" className={cx("grid h-8 w-8 place-items-center rounded-lg hover:bg-zinc-100", FOCUS)}>
            <X size={15} aria-hidden="true" className={TEXT_MUTED} />
          </button>
        }
      />

      <div className="mt-3">
        <p className={cx("text-[15px] font-semibold leading-snug", TEXT_STRONG)}>{campaign.name}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge Icon={ChannelIcon}>{CHANNEL_META[campaign.channel].label}</Badge>
          <Badge tone={status === "sending" ? "accent" : "neutral"} Icon={StatusIcon}>
            {STATUS_META[status].label}
          </Badge>
        </div>
      </div>

      {campaign.pausedReason ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-zinc-50 p-2.5">
          <AlertTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-500" />
          <p className={cx("text-xs font-normal leading-relaxed", TEXT_MUTED_ON_TINT)}>{campaign.pausedReason}</p>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Send window</dt>
          <dd className={cx("mt-0.5 whitespace-nowrap text-sm font-medium tabular-nums", TEXT_STRONG)}>{formatDayRange(campaign.startDay, campaign.endDay)}</dd>
        </div>
        <div>
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Audience</dt>
          <dd className={cx("mt-0.5 flex items-center gap-1 text-sm font-medium tabular-nums", TEXT_STRONG)}>
            <Users size={12} aria-hidden="true" className="text-zinc-400" />
            {compactNumber(campaign.audience)}
          </dd>
        </div>
        <div>
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Owner</dt>
          <dd className={cx("mt-0.5 truncate text-sm font-medium", TEXT_STRONG)}>{campaign.owner}</dd>
        </div>
        <div className="col-span-2">
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Bounce / spam / unsub</dt>
          <dd className={cx("mt-0.5 whitespace-nowrap text-sm font-medium tabular-nums", TEXT_STRONG)}>
            {pct(campaign.bounceRate)} / {pct(campaign.spamRate)} / {pct(campaign.unsubRate)}
          </dd>
        </div>
      </dl>

      <div className={cx("mt-4 rounded-xl border p-2.5", BORDER)}>
        <p className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Message preview</p>
        <p className={cx("mt-1 text-sm font-normal leading-relaxed", TEXT_MUTED)}>{campaign.subject}</p>
      </div>
    </Card>
  );
}
