"use client";

import { Calendar, GitBranch, Hash, Kanban, PenTool, Share2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Integration, IconName } from "../data";
import { Card, SectionHeading, Toggle, cx } from "../ui";

const ICONS: Record<IconName, LucideIcon> = {
  hash: Hash,
  "git-branch": GitBranch,
  "pen-tool": PenTool,
  kanban: Kanban,
  "share-2": Share2,
  calendar: Calendar,
};

export function IntegrationsSection({
  integrations,
  onToggle,
}: {
  integrations: Integration[];
  onToggle: (id: string, connected: boolean) => void;
}) {
  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <div className="space-y-5">
      <Card>
        <SectionHeading title="Integrations" description={`${connectedCount} of ${integrations.length} tools connected.`} />
        <ul className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          {integrations.map((i) => {
            const Icon = ICONS[i.icon];
            return (
              <li key={i.id} className="min-w-0 rounded-lg border border-zinc-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700" aria-hidden="true">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <Toggle checked={i.connected} onChange={(next) => onToggle(i.id, next)} label={`${i.connected ? "Disconnect" : "Connect"} ${i.name}`} />
                </div>
                <p className="mt-3 truncate text-sm font-semibold text-zinc-900">{i.name}</p>
                <p className="mt-1 text-xs text-zinc-500">{i.description}</p>
                <p className={cx("mt-3 flex items-center gap-1.5 text-xs font-medium", i.connected ? "text-emerald-700" : "text-zinc-500")}>
                  <span className={cx("h-1.5 w-1.5 rounded-full", i.connected ? "bg-emerald-500" : "bg-zinc-300")} aria-hidden="true" />
                  {i.connected ? "Connected" : "Not connected"}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
