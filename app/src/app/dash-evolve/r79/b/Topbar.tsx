"use client";

import { Bell, Download, Menu, Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CURRENT_USER, NOTIFICATIONS } from "./data";
import { BORDER, cx, FOCUS, HOVER_BG, PANEL_BG, TEXT_PRIMARY, TEXT_SECONDARY, TRANSITION } from "./tokens";
import { useOutsideClose } from "./ui";

export default function Topbar({
  onOpenPalette,
  onOpenMobileNav,
  onExport,
}: {
  onOpenPalette: () => void;
  onOpenMobileNav: () => void;
  onExport: () => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose(accountOpen, () => setAccountOpen(false));

  return (
    <header className={cx("sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 sm:px-6 lg:px-8", BORDER, PANEL_BG, "backdrop-blur supports-[backdrop-filter]:bg-white/90")}>
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-lg border lg:hidden", BORDER, HOVER_BG, TRANSITION, FOCUS)}
      >
        <Menu size={18} aria-hidden="true" className={TEXT_SECONDARY} />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={cx(
          "flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 text-left sm:max-w-sm",
          BORDER,
          "bg-zinc-50",
          "hover:bg-zinc-100",
          TRANSITION,
          FOCUS,
        )}
      >
        <Search size={16} aria-hidden="true" className={TEXT_SECONDARY} />
        <span className={cx("min-w-0 flex-1 truncate text-sm font-normal", TEXT_SECONDARY)}>Search channels, campaigns…</span>
        <kbd className={cx("hidden shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium sm:inline-block", BORDER, PANEL_BG, TEXT_SECONDARY)}>⌘K</kbd>
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onExport}
          className={cx(
            // White text on teal-600 (the shared ACCENT_BG token, used elsewhere only for
            // icon-only chips where the 3:1 non-text threshold applies) measures ~3.74:1 — below
            // the 4.5:1 normal-text floor this button's visible label needs. teal-700 clears it
            // at ~5.47:1, so this button uses that directly instead of the shared token.
            "hidden h-11 items-center gap-2 rounded-xl bg-teal-700 px-3.5 text-sm font-medium text-white hover:bg-teal-800 sm:flex",
            TRANSITION,
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900",
          )}
        >
          <Download size={16} aria-hidden="true" />
          Export snapshot
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((v) => !v)}
            aria-label={`Notifications, ${NOTIFICATIONS.length} unread`}
            className={cx("relative grid h-11 w-11 place-items-center rounded-lg border", BORDER, HOVER_BG, TRANSITION, FOCUS)}
          >
            <Bell size={17} aria-hidden="true" className={TEXT_SECONDARY} />
            <span aria-hidden="true" className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-teal-600" />
          </button>
          {notifOpen ? (
            <div role="menu" aria-label="Notifications" className={cx("absolute right-0 top-full z-40 mt-2 w-80 max-w-[85vw] rounded-xl border p-1.5", BORDER, PANEL_BG, "shadow-xl shadow-zinc-900/10")}>
              <p className={cx("px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY)}>Recent activity</p>
              {NOTIFICATIONS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="menuitem"
                  onClick={() => setNotifOpen(false)}
                  className={cx("block w-full rounded-lg px-2.5 py-2 text-left", FOCUS, HOVER_BG, TRANSITION)}
                >
                  <p className={cx("text-[13px] font-medium", TEXT_PRIMARY)}>{n.title}</p>
                  <p className={cx("mt-0.5 text-xs font-normal leading-relaxed", TEXT_SECONDARY)}>{n.detail}</p>
                  <p className={cx("mt-1 text-[11px] font-normal", TEXT_SECONDARY)}>{n.time}</p>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((v) => !v)}
            aria-label={`Open account menu for ${CURRENT_USER.name}`}
            className={cx("h-11 w-11 shrink-0 overflow-hidden rounded-full border", BORDER, TRANSITION, FOCUS)}
          >
            <Image
              src={`https://images.unsplash.com/photo-${CURRENT_USER.avatarId}?w=72&h=72&fit=crop&crop=faces`}
              alt=""
              width={44}
              height={44}
              className="h-full w-full object-cover"
            />
          </button>
          {accountOpen ? (
            <div role="menu" aria-label="Account" className={cx("absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border p-1.5", BORDER, PANEL_BG, "shadow-xl shadow-zinc-900/10")}>
              <div className="px-2.5 py-2">
                <p className={cx("text-sm font-medium", TEXT_PRIMARY)}>{CURRENT_USER.name}</p>
                <p className={cx("text-xs font-normal", TEXT_SECONDARY)}>{CURRENT_USER.role}</p>
              </div>
              <div className={cx("my-1 border-t", BORDER)} />
              <button
                type="button"
                role="menuitem"
                onClick={() => setAccountOpen(false)}
                className={cx("flex w-full items-center rounded-lg px-2.5 py-2 text-left text-sm font-normal", TEXT_PRIMARY, HOVER_BG, TRANSITION, FOCUS)}
              >
                Profile settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => setAccountOpen(false)}
                className={cx("flex w-full items-center rounded-lg px-2.5 py-2 text-left text-sm font-normal", TEXT_PRIMARY, HOVER_BG, TRANSITION, FOCUS)}
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
