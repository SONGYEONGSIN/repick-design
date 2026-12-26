"use client";

import { useState } from "react";
import { Command, ChevronRight, BellDot } from "lucide-react";
import { NOTIFICATIONS } from "../lib/data";

export function AccountMenuContent({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [showProfile, setShowProfile] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-expanded={showProfile}
        onClick={() => setShowProfile((v) => !v)}
        className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
      >
        View profile
        <ChevronRight
          className={`h-3.5 w-3.5 text-zinc-600 transition-transform duration-150 motion-reduce:transition-none ${showProfile ? "rotate-90" : ""}`}
          aria-hidden="true"
        />
      </button>
      {showProfile && (
        <div className="mx-3 mb-1 rounded-lg bg-zinc-50 px-3 py-2 text-xs font-normal text-zinc-700">
          <p className="font-medium text-zinc-900">Jordan Ames</p>
          <p>Returns Lead · Outerbound Supply</p>
          <p>jordan.ames@outerbound.example</p>
        </div>
      )}
      <button
        type="button"
        onClick={onOpenPalette}
        className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
      >
        Keyboard shortcuts
        <span className="flex items-center gap-1 text-xs text-zinc-600">
          <Command className="h-3 w-3" aria-hidden="true" />K
        </span>
      </button>
      <div className="mx-3 my-1 h-px bg-zinc-100" />
      <p className="px-3 py-1 text-xs font-normal text-zinc-600">Outerbound Supply workspace</p>
    </div>
  );
}

export function NotificationsContent({
  readIds,
  onToggleRead,
}: {
  readIds: string[];
  onToggleRead: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-600">
        Notifications
      </p>
      {NOTIFICATIONS.map((n) => {
        const isRead = readIds.includes(n.id);
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => onToggleRead(n.id)}
            className="flex items-start gap-2 rounded-lg px-3 py-2 text-left hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
          >
            {isRead ? (
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-zinc-300" aria-hidden="true" />
            ) : (
              <BellDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2541B2]" aria-hidden="true" />
            )}
            <span className="flex min-w-0 flex-col">
              <span className={`text-sm ${isRead ? "font-normal text-zinc-600" : "font-medium text-zinc-900"}`}>
                {n.title}
              </span>
              <span className="text-xs font-normal text-zinc-600">{n.detail}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
