"use client";

import { Bell, ChevronDown, LogOut, Menu, Search, Settings, TriangleAlert, UserRound } from "lucide-react";
import { useState } from "react";
import { NOTIFICATIONS, CURRENT_USER } from "./data";
import { HAIRLINE, FOCUS, HOVER_SURFACE, PANEL_BG, SURFACE_SOFT, INK_FAINT, INK_QUIET, INK_PRIMARY, MOTION, NUM, cls } from "./theme";
import { PersonAvatar, useClickAway } from "./kit";

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Notifications, ${NOTIFICATIONS.length} unread`}
        onClick={() => setOpen((v) => !v)}
        className={cls("relative grid h-11 w-11 place-items-center rounded-xl border", HAIRLINE, SURFACE_SOFT, HOVER_SURFACE, MOTION, FOCUS)}
      >
        <Bell size={16} aria-hidden="true" className={INK_FAINT} />
        <span className={cls("absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-rose-400 text-[9px] font-semibold text-[#09090B]", NUM)}>{NOTIFICATIONS.length}</span>
      </button>
      {open ? (
        <div role="menu" aria-label="Notifications" className={cls("absolute right-0 top-full z-40 mt-1.5 w-72 rounded-xl border p-1.5", HAIRLINE, PANEL_BG, "shadow-xl shadow-black/40")}>
          <p className={cls("px-2 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>SLA alerts</p>
          <ul className="space-y-0.5">
            {NOTIFICATIONS.map((n) => (
              <li key={n.id} role="menuitem">
                <div className={cls("flex items-start gap-2 rounded-lg px-2 py-2 text-left text-xs", INK_QUIET)}>
                  <TriangleAlert size={13} aria-hidden="true" className={n.tone === "disputed" ? "mt-0.5 shrink-0 text-rose-400" : "mt-0.5 shrink-0 text-amber-400"} />
                  <span className="min-w-0 flex-1 leading-relaxed">{n.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cls("flex h-11 items-center gap-1.5 rounded-xl border pl-1 pr-2", HAIRLINE, SURFACE_SOFT, HOVER_SURFACE, MOTION, FOCUS)}
      >
        <PersonAvatar photoId={CURRENT_USER.avatarId} alt={`${CURRENT_USER.name} avatar`} size={32} />
        <ChevronDown size={14} aria-hidden="true" className={INK_FAINT} />
        <span className="sr-only">Open account menu</span>
      </button>
      {open ? (
        <div role="menu" aria-label="Account" className={cls("absolute right-0 top-full z-40 mt-1.5 w-56 rounded-xl border p-1", HAIRLINE, PANEL_BG, "shadow-xl shadow-black/40")}>
          <div className={cls("border-b px-2.5 py-2", HAIRLINE)}>
            <p className={cls("truncate text-sm font-medium", INK_PRIMARY)}>{CURRENT_USER.name}</p>
            <p className={cls("truncate text-[11px] font-normal", INK_FAINT)}>{CURRENT_USER.role}</p>
          </div>
          {[
            { label: "Profile", Icon: UserRound },
            { label: "Preferences", Icon: Settings },
            { label: "Sign out", Icon: LogOut },
          ].map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={cls("mt-0.5 flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm font-normal", INK_QUIET, HOVER_SURFACE, MOTION, FOCUS)}
            >
              <Icon size={15} aria-hidden="true" className={INK_FAINT} />
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function HeaderBar({
  onOpenSearch,
  onOpenMobileNav,
  onReviewNextEscalation,
}: {
  onOpenSearch: () => void;
  onOpenMobileNav: () => void;
  onReviewNextEscalation: () => void;
}) {
  return (
    <header className={cls("sticky top-0 z-20 flex h-11 items-center gap-2 border-b px-4 backdrop-blur sm:px-6 xl:px-8", HAIRLINE, "bg-zinc-950/85")}>
      <button type="button" onClick={onOpenMobileNav} className={cls("grid h-11 w-11 shrink-0 place-items-center rounded-xl lg:hidden", INK_FAINT, HOVER_SURFACE, MOTION, FOCUS)}>
        <Menu size={18} aria-hidden="true" />
        <span className="sr-only">Open navigation</span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        className={cls("flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 text-left sm:max-w-sm", HAIRLINE, SURFACE_SOFT, HOVER_SURFACE, MOTION, FOCUS)}
      >
        <Search size={15} aria-hidden="true" className={INK_FAINT} />
        <span className={cls("min-w-0 flex-1 truncate text-sm font-normal", INK_FAINT)}>Search items, sellers, categories…</span>
        <span className={cls("hidden shrink-0 items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10px] font-medium sm:flex", HAIRLINE, INK_FAINT)}>⌘K</span>
      </button>

      <div className="min-w-0 flex-1" />

      <button
        type="button"
        onClick={onReviewNextEscalation}
        className={cls("hidden h-11 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-medium sm:flex", "bg-[#14B8A6] text-[#09090B] hover:bg-[#1bcbb8] active:bg-[#109688]", MOTION, FOCUS)}
      >
        <TriangleAlert size={15} aria-hidden="true" />
        Review next escalation
      </button>
      <button
        type="button"
        onClick={onReviewNextEscalation}
        aria-label="Review next escalation"
        className={cls("grid h-11 w-11 shrink-0 place-items-center rounded-xl sm:hidden", "bg-[#14B8A6] text-[#09090B]", MOTION, FOCUS)}
      >
        <TriangleAlert size={17} aria-hidden="true" />
      </button>

      <NotificationsMenu />
      <AccountMenu />
    </header>
  );
}
