"use client";

import {
  Bell,
  BarChart3,
  CreditCard,
  FolderKanban,
  LifeBuoy,
  Plug,
  Receipt,
  Users,
  Workflow,
} from "lucide-react";
import Image from "next/image";
import type { ActivityItem } from "./data";
import { Card, SectionEyebrow } from "./ui";

const MODULE_ICON: Record<string, typeof Users> = {
  Payments: CreditCard,
  Team: Users,
  Projects: FolderKanban,
  Reports: BarChart3,
  Integrations: Plug,
  Automations: Workflow,
  Support: LifeBuoy,
  Billing: Receipt,
};

export function ActivityStrip({ items }: { items: ActivityItem[] }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[15px] font-bold text-zinc-900">Recent activity</h2>
        <SectionEyebrow>Last {items.length} events</SectionEyebrow>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.slice(0, 8).map((item) => {
          const Icon = MODULE_ICON[item.module] ?? Bell;
          return (
            <li
              key={item.id}
              className="min-w-0 rounded-lg border border-zinc-100 bg-zinc-50/60 p-3"
            >
              <div className="flex items-start gap-2.5">
                {item.avatarId ? (
                  <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-zinc-200">
                    <Image
                      src={`https://images.unsplash.com/photo-${item.avatarId}?w=56&h=56&fit=crop&crop=faces&q=80`}
                      alt=""
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-zinc-600">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-xs text-zinc-700">
                    <span className="font-semibold text-zinc-900">
                      {item.actor}
                    </span>{" "}
                    {item.text}
                  </span>
                  <span className="mt-1 block text-[11px] text-zinc-500">
                    {item.when}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
