import { CalendarClock, Clock3, Server, Siren, Users } from "lucide-react";
import type { Incident } from "./data";
import { RESPONDERS, formatCount } from "./data";
import { NUM, TEXT_AUX, TEXT_PRIMARY, cx } from "./tokens";
import { Avatar, Card, CardHead } from "./ui";
import TrendChart from "./TrendChart";

function Fact({ Icon, label, value }: { Icon: typeof Siren; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <dt className={cx("flex shrink-0 items-center gap-1.5 text-[11px] font-normal", TEXT_AUX)}>
        <Icon size={14} aria-hidden="true" className="shrink-0" />
        <span>{label}</span>
      </dt>
      <dd className="min-w-0 flex-1 pl-1">
        <p className={cx("truncate text-sm font-medium", NUM, TEXT_PRIMARY)}>{value}</p>
      </dd>
    </div>
  );
}

export default function OverviewTab({ incident }: { incident: Incident }) {
  const responder = incident.assignee ? RESPONDERS[incident.assignee] : null;

  return (
    <div className="flex flex-col gap-4">
      <TrendChart />

      <Card>
        <CardHead title="Key facts" />
        <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          <Fact Icon={CalendarClock} label="Started" value={incident.startedLabel} />
          <Fact Icon={Clock3} label={incident.status === "resolved" ? "Duration" : "Elapsed"} value={incident.elapsedLabel} />
          <Fact Icon={Server} label="Affected service" value={incident.service} />
          <Fact Icon={Users} label="Impacted users" value={formatCount(incident.impactedUsers)} />
        </dl>
      </Card>

      <Card>
        <CardHead title="Responders" hint="People currently engaged on this incident." />
        <ul className="mt-3 space-y-2.5">
          {responder ? (
            <li className="flex items-center gap-2.5">
              <Avatar photoId={responder.avatarId} alt={responder.name} size={30} />
              <div className="min-w-0 flex-1">
                <p className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{responder.name}</p>
                <p className={cx("truncate text-[11px] font-normal", TEXT_AUX)}>{responder.role} · primary assignee</p>
              </div>
            </li>
          ) : (
            <li className={cx("text-sm font-normal", TEXT_AUX)}>No assignee yet — unowned.</li>
          )}
        </ul>
      </Card>
    </div>
  );
}
