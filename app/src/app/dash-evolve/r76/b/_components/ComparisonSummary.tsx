import { AlertTriangle, Minus, ThumbsUp, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import type { Entity } from "../data";
import type { RankedEntity, StatusTone } from "../lib/scoring";
import { STATUS_LABEL, statusForRank } from "../lib/scoring";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Progress } from "./ui/Progress";
import { Sparkline } from "./ui/Sparkline";
import { DISPLAY_STYLE } from "../lib/style";
import { formatScore } from "../lib/format";

const STATUS_ICON: Record<StatusTone, typeof Trophy> = {
  recommended: Trophy,
  strongFit: ThumbsUp,
  needsReview: AlertTriangle,
};

const STATUS_TONE_CLASS: Record<StatusTone, "accentStrong" | "accent" | "outline"> = {
  recommended: "accentStrong",
  strongFit: "accent",
  needsReview: "outline",
};

export function ComparisonSummary({
  ranked,
  entities,
  profileLabel,
  strongestAttribute,
}: {
  ranked: RankedEntity[];
  entities: Entity[];
  profileLabel: string;
  strongestAttribute: (entityId: Entity["id"]) => { label: string; value: number };
}) {
  const leader = ranked[0];
  const leaderEntity = entities.find((e) => e.id === leader?.entityId);
  const rest = ranked.slice(1);

  return (
    <div className="flex flex-col gap-4">
      {/* Always-visible headline result — never hover-only. */}
      <Card className="flex flex-col gap-1">
        <p className="text-sm font-normal text-zinc-400">
          Under the <span className="font-medium text-zinc-200">{profileLabel}</span> weighting profile
        </p>
        <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span style={DISPLAY_STYLE} className="text-4xl font-bold tabular-nums text-zinc-50 sm:text-5xl">
            {leaderEntity?.name}
          </span>
          <span style={DISPLAY_STYLE} className="text-2xl font-bold tabular-nums text-violet-300">
            {formatScore(leader?.score ?? 0)}
          </span>
        </p>
        <p className="text-sm font-normal text-zinc-400">
          leads this comparison, ahead of{" "}
          {rest
            .map((r) => {
              const e = entities.find((en) => en.id === r.entityId);
              return `${e?.name} (${formatScore(r.score)})`;
            })
            .join(" and ")}
          .
        </p>
      </Card>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ranked.map((entry) => {
          const entity = entities.find((e) => e.id === entry.entityId);
          if (!entity) return null;
          const status = statusForRank(entry.rank, ranked.length);
          const StatusIcon = STATUS_ICON[status];
          const first = entity.history[0];
          const last = entity.history[entity.history.length - 1];
          const delta = last - first;
          const DeltaIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
          const top = strongestAttribute(entity.id);

          return (
            <li key={entity.id} className="min-w-0">
              <Card className="flex h-full flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${entity.accentSoftBg} text-xs font-bold ${entity.accent}`}
                      aria-hidden="true"
                    >
                      {entity.initial}
                    </span>
                    <span className="truncate text-sm font-medium text-zinc-100">{entity.name}</span>
                  </div>
                  <Badge tone={STATUS_TONE_CLASS[status]} icon={StatusIcon}>
                    {STATUS_LABEL[status]}
                  </Badge>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                      Rank #{entry.rank} score
                    </p>
                    <p style={DISPLAY_STYLE} className="text-3xl font-bold tabular-nums text-zinc-50">
                      {formatScore(entry.score)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <Sparkline values={entity.history} strokeClassName={entity.strokeClass} />
                    <span
                      className={`flex items-center gap-1 text-xs font-medium tabular-nums ${
                        delta >= 0 ? "text-violet-300" : "text-zinc-400"
                      }`}
                    >
                      <DeltaIcon className="h-3 w-3" aria-hidden="true" />
                      {delta >= 0 ? "+" : ""}
                      {delta} / 6 qtrs
                    </span>
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-normal text-zinc-400">Strongest: {top.label}</span>
                    <span className="font-medium tabular-nums text-zinc-200">{top.value}</span>
                  </div>
                  <Progress
                    value={top.value}
                    label={`${entity.name} strongest attribute, ${top.label}`}
                    barClassName={entity.fillClass}
                  />
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
