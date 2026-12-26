import { Clock3, Scale, ShieldCheck } from "lucide-react";
import { ACTIVITY_LOG, ATTRIBUTES, WEIGHT_PROFILES, type ActivityEntry } from "../data";
import { Card } from "./ui/Card";
import { Tabs } from "./ui/Tabs";

const ACTIVITY_ICON: Record<ActivityEntry["kind"], typeof Scale> = {
  weight: Scale,
  score: ShieldCheck,
  support: Clock3,
};

function MethodologyPanel() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div>
        <h3 className="mb-2 text-sm font-bold text-zinc-100">Attribute definitions</h3>
        <ul className="flex flex-col gap-2">
          {ATTRIBUTES.map((attribute) => (
            <li key={attribute.id} className="text-sm font-normal text-zinc-400">
              <span className="font-medium text-zinc-200">{attribute.label}.</span> {attribute.description}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-zinc-100">Weighting profiles</h3>
        <ul className="flex flex-col gap-2">
          {WEIGHT_PROFILES.map((profile) => (
            <li key={profile.id} className="text-sm font-normal text-zinc-400">
              <span className="font-medium text-zinc-200">{profile.label}.</span> {profile.description}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ActivityPanel() {
  return (
    <ol className="flex flex-col gap-3">
      {ACTIVITY_LOG.map((entry) => {
        const Icon = ACTIVITY_ICON[entry.kind];
        return (
          <li key={entry.id} className="flex gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-400/10 text-violet-300">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-100">{entry.title}</p>
              <p className="text-sm font-normal text-zinc-400">{entry.detail}</p>
              <p className="mt-0.5 text-xs font-normal text-zinc-400">{entry.timestamp}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function InsightsPanel() {
  return (
    <Card>
      <h2 className="mb-3 text-base font-bold text-zinc-50">Vendor insights</h2>
      <Tabs
        ariaLabel="Vendor insights detail"
        items={[
          { id: "methodology", label: "Methodology", panel: <MethodologyPanel /> },
          { id: "activity", label: "Activity", panel: <ActivityPanel /> },
        ]}
      />
    </Card>
  );
}
