"use client";

import { Radio, ShieldHalf } from "lucide-react";
import { aggregateDeliverability, campaignById, campaignStatus, Campaign, CHANNEL_META, compactNumber, formatDayRange, pct, STATUS_META } from "./data";
import { cx, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG } from "./tokens";
import { Card, STATUS_ICONS } from "./ui";

// Reads a *different* governing signal than CampaignDetailPanel: spotlightId is set purely by
// pointer hover or keyboard focus on a bar in CampaignTimeline, clears on leave/blur, and is never
// written by a click/pin. This strip is the only consumer of it. The detail panel below reads the
// separate, click-driven pinnedId instead and never touches this state — two independent scopes
// living in two different widgets, not one id threaded through both.
export default function DeliverabilityStrip({ spotlightId, visibleCampaigns, windowLabel }: { spotlightId: string | null; visibleCampaigns: Campaign[]; windowLabel: string }) {
  const spotlighted = spotlightId ? campaignById(spotlightId) : undefined;
  const snapshot = aggregateDeliverability(spotlighted ? [spotlighted] : visibleCampaigns);

  const statusLabel = spotlighted ? STATUS_META[campaignStatus(spotlighted)].label : null;
  const StatusIcon = spotlighted ? STATUS_ICONS[STATUS_META[campaignStatus(spotlighted)].iconKey] : null;

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
          <ShieldHalf size={15} aria-hidden="true" />
        </span>
        <p aria-live="polite" className={cx("min-w-0 flex-1 truncate text-[13px] font-medium", TEXT_STRONG)}>
          {spotlighted ? (
            <>
              {spotlighted.name}
              <span className={cx("ml-1.5 font-normal", TEXT_MUTED)}>
                &middot; {CHANNEL_META[spotlighted.channel].label} &middot; {formatDayRange(spotlighted.startDay, spotlighted.endDay)}
              </span>
            </>
          ) : (
            <>
              Deliverability &mdash; {windowLabel} window aggregate
              <span className={cx("ml-1.5 font-normal", TEXT_MUTED)}>&middot; hover or focus a bar below for one campaign&rsquo;s numbers</span>
            </>
          )}
        </p>
        {spotlighted && statusLabel && StatusIcon ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
            <StatusIcon size={11} aria-hidden="true" />
            {statusLabel}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
            <Radio size={11} aria-hidden="true" />
            {visibleCampaigns.length} in view
          </span>
        )}
      </div>

      <dl className="mt-3 flex flex-wrap divide-y divide-zinc-100 sm:divide-y-0 sm:divide-x">
        <div className="w-1/2 py-1 pr-4 sm:w-auto sm:flex-1 sm:py-0">
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Audience reached</dt>
          <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_STRONG)}>{compactNumber(snapshot.audience)}</dd>
        </div>
        <div className="w-1/2 py-1 pl-4 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5">
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Bounce rate</dt>
          <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_STRONG)}>{pct(snapshot.bounceRate)}</dd>
        </div>
        <div className="w-1/2 py-1 pr-4 pt-3 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5 sm:pt-0">
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Spam complaints</dt>
          <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_STRONG)}>{pct(snapshot.spamRate)}</dd>
        </div>
        <div className="w-1/2 py-1 pl-4 pt-3 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5 sm:pt-0">
          <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT)}>Unsubscribes</dt>
          <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_STRONG)}>{pct(snapshot.unsubRate)}</dd>
        </div>
      </dl>
    </Card>
  );
}
