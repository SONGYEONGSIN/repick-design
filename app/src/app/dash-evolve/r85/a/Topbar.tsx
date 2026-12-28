"use client";

import { useId, useRef, useState } from "react";
import { Bell, LogOut, Menu, Plus, Search, Settings2, User } from "lucide-react";
import { Avatar, IconButton, Kbd } from "./ui";
import { useOutsideClose } from "./hooks";

const NOTIFICATIONS = [
  { title: "Photography fell behind target", detail: "Oct 15 — 2 of 4 photo seats filled during Fall Drop week." },
  { title: "All-hands coverage plan published", detail: "Oct 26 — minimal on-call crew confirmed for the offsite." },
  { title: "Weekend catch-up shift added", detail: "Oct 17 — extra Saturday seat opened to clear the photo queue." },
];

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClose(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <IconButton
        label={`Notifications, ${NOTIFICATIONS.length} unread`}
        active={open}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="relative">
          <Bell className="size-5" aria-hidden="true" />
          <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full border border-zinc-950 bg-rose-600 text-[9px] font-semibold text-white">
            {NOTIFICATIONS.length}
          </span>
        </span>
      </IconButton>
      {open ? (
        <div
          role="region"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+8px)] z-30 w-80 max-w-[85vw] rounded-xl border border-white/10 bg-zinc-900 p-2 shadow-xl"
        >
          <p className="px-2 py-1.5 text-xs font-medium text-zinc-400">Recent alerts</p>
          <ul className="flex flex-col gap-1">
            {NOTIFICATIONS.map((n) => (
              <li key={n.title} className="rounded-lg px-2 py-2 hover:bg-white/5">
                <p className="text-sm text-zinc-100">{n.title}</p>
                <p className="mt-0.5 text-xs text-zinc-400">{n.detail}</p>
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
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClose(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        aria-label="JL, account menu for Jordan Lee"
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-transparent hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
      >
        <Avatar name="Jordan Lee" size={30} />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+8px)] z-30 w-52 rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-xl"
        >
          <div className="px-2.5 py-2">
            <p className="text-sm font-medium text-zinc-100">Jordan Lee</p>
            <p className="text-xs text-zinc-400">jordan.lee@repick.io</p>
          </div>
          <div className="my-1 h-px bg-white/10" />
          <button
            role="menuitem"
            type="button"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
          >
            <User className="size-4" aria-hidden="true" /> Profile
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
          >
            <Settings2 className="size-4" aria-hidden="true" /> Settings
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
          >
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Topbar({ onOpenDrawer, onOpenPalette }: { onOpenDrawer: () => void; onOpenPalette: () => void }) {
  const searchUid = useId();
  const searchFallbackId = `${searchUid}-fallback`;
  const searchPhraseId = `${searchUid}-phrase`;
  const searchKbdId = `${searchUid}-kbd`;
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950/80 px-3 backdrop-blur sm:px-4 md:px-6">
      <IconButton label="Open navigation" onClick={onOpenDrawer} className="md:hidden">
        <Menu className="size-5" aria-hidden="true" />
      </IconButton>

      {/*
        Reassignment fix (r85/a, was r84/b defect #2 — SUPERSEDES two prior attempts at this
        fix). Attempt 1 added the literal "⌘K" substring to a hand-written `aria-label`. Attempt
        2 tried `aria-hidden` on the visible phrase + kbd hint, reasoning hidden content is
        excluded from axe's comparison — re-measured via direct desktop-preset Lighthouse and it
        was STILL flagged: `label-content-name-mismatch` is a Voice-Control-user concern (a
        sighted user says "click search or jump to a day" and expects it to work), so `aria-hidden`
        deliberately does NOT exempt text from it — hiding something from the accessibility tree
        doesn't make it invisible to a sighted voice-control user.
        The actual fix: stop overriding the name with a free-standing `aria-label` string and
        instead build the accessible name FROM the real visible nodes via `aria-labelledby`, so
        whichever text is actually rendered at the current breakpoint IS, structurally, the
        accessible name — nothing left to mismatch. Below `sm:` only the icon shows, so a
        `sr-only sm:hidden` fallback (visually hidden *and*, via `sm:hidden`'s real `display:none`,
        excluded from the accessible-name computation at `sm:`+ where it would otherwise
        duplicate the real phrase) supplies the name at that width; at `sm:`+ the real phrase +
        kbd hint (still `hidden` below `sm:`, so excluded there) supply it instead — exactly one
        of the two sources is ever "visible" (in the accessibility-tree sense) at a given width.
      */}
      <button
        type="button"
        onClick={onOpenPalette}
        aria-labelledby={`${searchFallbackId} ${searchPhraseId} ${searchKbdId}`}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-left text-zinc-400 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:max-w-xs"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span id={searchFallbackId} className="sr-only sm:hidden">
          Search for a day
        </span>
        <span id={searchPhraseId} className="hidden truncate text-sm sm:inline">
          Search or jump to a day…
        </span>
        {/* Real space text node — see the long comment above; `aria-labelledby` joins referenced
            names with a space, but these adjacent JSX spans render with none on their own.
            Scoped to the same breakpoint as its neighbors so it never renders as stray text
            below `sm:`, where both are `display:none` anyway. */}
        <span aria-hidden="true" className="hidden sm:inline"> </span>
        <span id={searchKbdId} className="ml-auto hidden shrink-0 sm:inline">
          <Kbd>⌘K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          className="hidden h-11 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:inline-flex"
        >
          <Plus className="size-4" aria-hidden="true" /> New coverage request
        </button>
        <IconButton label="New coverage request" className="sm:hidden">
          <Plus className="size-5" aria-hidden="true" />
        </IconButton>
        <NotificationsMenu />
        <AccountMenu />
      </div>
    </header>
  );
}
