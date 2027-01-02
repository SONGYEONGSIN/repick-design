"use client";

import { Bell, LogOut, Menu, Search, Settings, Siren, User } from "lucide-react";
import { useState } from "react";
import { CURRENT_USER } from "./data";
import { ACCENT_SOLID, BORDER, FOCUS, HOVER_BG, PANEL_BG, SURFACE_INSET, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Avatar, useOutsideClose } from "./ui";

const NOTIFICATIONS = [
  { id: "n1", text: "INC-241 escalated to secondary on-call (Owen Patel)", time: "4m ago", incidentId: "INC-241" },
  { id: "n2", text: "INC-240 acknowledged by Owen Patel", time: "1h ago", incidentId: "INC-240" },
  { id: "n3", text: "Postmortem for INC-234 is still in draft, 2 days open", time: "6h ago", incidentId: "INC-234" },
];

// This pill is the hover→ephemeral half of the page's selection-sync demo. It reads
// ONLY `previewIncident` (set by IncidentList's onMouseEnter/onFocus, cleared on
// leave/blur) and nothing else — it never touches `selectedIncidentId` or
// `pinnedAlert`, so it cannot be confused with either of those two other,
// independently-scoped reactions.
function PreviewPill({ previewIncident }: { previewIncident: { id: string; title: string } | null }) {
  return (
    <div
      aria-live="polite"
      className={cx(
        "hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-normal transition-opacity duration-150 motion-reduce:transition-none md:flex",
        BORDER,
        SURFACE_INSET,
        TEXT_MUTED,
        previewIncident ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <Siren size={13} aria-hidden="true" className="shrink-0 text-amber-400" />
      <span className="max-w-[220px] truncate">{previewIncident ? `Previewing ${previewIncident.id} · ${previewIncident.title}` : "Previewing"}</span>
    </div>
  );
}

export default function Topbar({
  onOpenSearch,
  onOpenDeclare,
  onOpenMobileNav,
  onSelectIncident,
  previewIncident,
}: {
  onOpenSearch: () => void;
  onOpenDeclare: () => void;
  onOpenMobileNav: () => void;
  onSelectIncident: (id: string) => void;
  previewIncident: { id: string; title: string } | null;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const userRef = useOutsideClose(userOpen, () => setUserOpen(false));

  return (
    <header className={cx("sticky top-0 z-20 flex h-11 shrink-0 items-center gap-2 border-b px-3 sm:px-4", BORDER, PANEL_BG)}>
      <button type="button" onClick={onOpenMobileNav} className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-lg text-sm font-medium lg:hidden", TEXT_AUX, HOVER_BG, TRANSITION, FOCUS)}>
        <Menu size={18} aria-hidden="true" />
        <span className="sr-only">Open navigation</span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        aria-haspopup="dialog"
        className={cx("ml-1 flex h-11 flex-1 items-center gap-2 rounded-lg border pl-3 pr-2.5 text-left text-sm font-normal sm:max-w-sm", BORDER, SURFACE_INSET, HOVER_BG, TEXT_MUTED, TRANSITION, FOCUS)}
      >
        <Search size={16} aria-hidden="true" className="shrink-0" />
        <span className="sr-only truncate sm:not-sr-only sm:inline">Search incidents, services, people</span>
        <span aria-hidden="true" className={cx("ml-auto hidden shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium sm:inline-flex", BORDER, PANEL_BG, TEXT_AUX)}>
          &#8984;K
        </span>
      </button>

      <PreviewPill previewIncident={previewIncident} />

      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={onOpenDeclare} aria-label="Declare incident" className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-lg sm:hidden", ACCENT_SOLID, TRANSITION, FOCUS)}>
          <Siren size={17} aria-hidden="true" />
        </button>
        <button type="button" onClick={onOpenDeclare} className={cx("hidden h-11 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium sm:inline-flex", ACCENT_SOLID, TRANSITION, FOCUS)}>
          <Siren size={15} aria-hidden="true" />
          Declare incident
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            className={cx("relative grid h-11 w-11 place-items-center rounded-lg", TEXT_AUX, HOVER_BG, TRANSITION, FOCUS)}
          >
            <Bell size={17} aria-hidden="true" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400" aria-hidden="true" />
            <span className="sr-only">Notifications, 3 unread</span>
          </button>
          {notifOpen ? (
            <div role="menu" aria-label="Notifications" className={cx("absolute right-0 top-full z-40 mt-1.5 w-80 rounded-xl border p-1.5", BORDER, PANEL_BG, "shadow-xl shadow-black/40")}>
              <p className={cx("px-2 py-1 text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_AUX)}>Recent activity</p>
              {NOTIFICATIONS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectIncident(n.incidentId);
                    setNotifOpen(false);
                  }}
                  className={cx("block w-full rounded-lg px-2 py-2 text-left", TRANSITION, FOCUS, HOVER_BG)}
                >
                  <p className={cx("text-sm font-normal leading-snug", TEXT_PRIMARY)}>{n.text}</p>
                  <p className={cx("mt-0.5 text-[11px] font-normal", TEXT_AUX)}>{n.time}</p>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => setUserOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={userOpen}
            aria-label={`${CURRENT_USER.initials} account menu`}
            className={cx("grid h-11 w-11 place-items-center rounded-lg", HOVER_BG, TRANSITION, FOCUS)}
          >
            <Avatar photoId={CURRENT_USER.avatarId} alt="" size={30} />
          </button>
          {userOpen ? (
            <div role="menu" aria-label="Account" className={cx("absolute right-0 top-full z-40 mt-1.5 w-56 rounded-xl border p-1.5", BORDER, PANEL_BG, "shadow-xl shadow-black/40")}>
              <div className="px-2 py-1.5">
                <p className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{CURRENT_USER.name}</p>
                <p className={cx("truncate text-[11px] font-normal", TEXT_AUX)}>{CURRENT_USER.role}</p>
              </div>
              <div className={cx("my-1 h-px", BORDER, "border-t")} />
              <button type="button" role="menuitem" onClick={() => setUserOpen(false)} className={cx("flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-sm font-normal", TEXT_MUTED, TRANSITION, FOCUS, HOVER_BG)}>
                <User size={15} aria-hidden="true" /> Profile
              </button>
              <button type="button" role="menuitem" onClick={() => setUserOpen(false)} className={cx("flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-sm font-normal", TEXT_MUTED, TRANSITION, FOCUS, HOVER_BG)}>
                <Settings size={15} aria-hidden="true" /> Settings
              </button>
              <button type="button" role="menuitem" onClick={() => setUserOpen(false)} className={cx("flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-sm font-normal", TEXT_MUTED, TRANSITION, FOCUS, HOVER_BG)}>
                <LogOut size={15} aria-hidden="true" /> Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
