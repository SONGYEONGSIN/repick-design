"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Campaign, campaignStatus, CampaignStatus, Channel, CHANNEL_META, CHANNEL_ORDER, STATUS_META, STATUS_ORDER } from "./data";
import { cx, FOCUS, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG, TRANSITION } from "./tokens";
import { CHANNEL_ICONS, FilterChip, STATUS_ICONS } from "./ui";

// Plain shared filter state, read by both the Gantt rows below and ScheduleTable further down the
// page — this is ordinary filtering, not the pinned/spotlight sync pair the brief's sync-axis rule
// is about, so one lifted Set<Channel>/Set<CampaignStatus> threaded to both is the right call here.
export default function FilterRail({
  windowCampaigns,
  activeChannels,
  activeStatuses,
  onToggleChannel,
  onToggleStatus,
  onReset,
}: {
  windowCampaigns: Campaign[];
  activeChannels: Set<Channel>;
  activeStatuses: Set<CampaignStatus>;
  onToggleChannel: (c: Channel) => void;
  onToggleStatus: (s: CampaignStatus) => void;
  onReset: () => void;
}) {
  const channelCounts = CHANNEL_ORDER.reduce<Record<Channel, number>>(
    (acc, ch) => ({ ...acc, [ch]: windowCampaigns.filter((c) => c.channel === ch).length }),
    {} as Record<Channel, number>,
  );
  const statusCounts = STATUS_ORDER.reduce<Record<CampaignStatus, number>>(
    (acc, st) => ({ ...acc, [st]: windowCampaigns.filter((c) => campaignStatus(c) === st).length }),
    {} as Record<CampaignStatus, number>,
  );

  return (
    <div className="flex w-full shrink-0 flex-col gap-4 border-b p-4 lg:w-56 lg:border-b-0 lg:border-r lg:p-5" style={{ borderColor: "#f4f4f5" }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal size={13} aria-hidden="true" className="text-zinc-400" />
          <p className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Filters</p>
        </div>
        <button type="button" onClick={onReset} className={cx("flex items-center gap-1 rounded-md px-1.5 py-2 text-[11px] font-medium text-zinc-500 hover:text-zinc-900", TRANSITION, FOCUS)}>
          <RotateCcw size={11} aria-hidden="true" />
          Reset
        </button>
      </div>

      <div>
        <p className={cx("mb-1.5 text-[11px] font-medium", TEXT_STRONG)}>Channel</p>
        <div className="flex flex-col gap-1">
          {CHANNEL_ORDER.map((ch) => (
            <FilterChip
              key={ch}
              label={CHANNEL_META[ch].label}
              count={channelCounts[ch]}
              active={activeChannels.has(ch)}
              onToggle={() => onToggleChannel(ch)}
              Icon={CHANNEL_ICONS[CHANNEL_META[ch].iconKey]}
            />
          ))}
        </div>
      </div>

      <div>
        <p className={cx("mb-1.5 text-[11px] font-medium", TEXT_STRONG)}>Status</p>
        <div className="flex flex-col gap-1">
          {STATUS_ORDER.map((st) => (
            <FilterChip
              key={st}
              label={STATUS_META[st].label}
              count={statusCounts[st]}
              active={activeStatuses.has(st)}
              onToggle={() => onToggleStatus(st)}
              Icon={STATUS_ICONS[STATUS_META[st].iconKey]}
            />
          ))}
        </div>
      </div>

      <p className={cx("text-[11px] font-normal leading-relaxed", TEXT_MUTED)}>Toggling a filter narrows the calendar and the schedule table below together.</p>
    </div>
  );
}
