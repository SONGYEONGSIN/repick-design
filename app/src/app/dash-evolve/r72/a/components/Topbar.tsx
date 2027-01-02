"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Search, Plus, Bell, ChevronDown, Circle, X } from "lucide-react";
import { FOCUS, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, NUM, cx } from "../lib/ui";
import { STAGE_LABEL, STAGE_ORDER, type StageKey } from "../lib/data";

interface TopbarProps {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  alertCount: number;
}

export function Topbar({ onOpenMobileNav, onOpenPalette, alertCount }: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [newFunnelOpen, setNewFunnelOpen] = useState(false);
  const [status, setStatus] = useState<"active" | "focus">("active");
  const notifRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) setAvatarOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-zinc-950/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06] lg:hidden", FOCUS)}
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={cx("flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-white/10 bg-zinc-900 px-3 text-sm font-normal text-zinc-400 hover:bg-white/[0.06] sm:max-w-xs", FOCUS)}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{"Search or jump to…"}</span>
        <kbd className="ml-auto hidden shrink-0 rounded border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-normal text-zinc-400 sm:inline">
          {"⌘K"}
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => setNewFunnelOpen(true)}
          className={cx("flex h-11 items-center gap-1.5 rounded-md bg-amber-400 px-3.5 text-sm font-bold text-zinc-950 hover:bg-amber-300 sm:px-4", FOCUS)}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">New funnel</span>
          <span className="sm:hidden">New</span>
        </button>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            className={cx("relative flex h-11 w-11 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06]", FOCUS)}
            aria-label={`Notifications, ${alertCount} unread`}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {alertCount > 0 && (
              <span className={cx("absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-zinc-950", NUM)}>
                {alertCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-[calc(100%+8px)] z-20 w-80 max-w-[85vw] overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl shadow-black/40">
              <div className={cx("border-b border-white/10 px-3.5 py-2.5 text-sm font-bold", TEXT_PRIMARY)}>Notifications</div>
              <ul className="divide-y divide-white/10">
                <li className={cx("px-3.5 py-3 text-sm font-normal", TEXT_SECONDARY)}>
                  <span className={cx("font-medium", TEXT_PRIMARY)}>{"Onboarding → Activated"}</span> drop-off rose above the 40% watch
                  threshold this week.
                </li>
                <li className={cx("px-3.5 py-3 text-sm font-normal", TEXT_SECONDARY)}>
                  <span className={cx("font-medium", TEXT_PRIMARY)}>Week of Nov 23</span>
                  {" posted the best signup→paid conversion in 12 weeks."}
                </li>
                <li className={cx("px-3.5 py-3 text-sm font-normal", TEXT_SECONDARY)}>Monthly funnel digest is ready to view.</li>
              </ul>
            </div>
          )}
        </div>

        <div className="relative" ref={avatarRef}>
          <button
            type="button"
            onClick={() => setAvatarOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={avatarOpen}
            className={cx("flex h-11 items-center gap-1.5 rounded-md px-1.5 hover:bg-white/[0.06]", FOCUS)}
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-zinc-200">
              RK
              <Circle
                className={cx("absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-zinc-950", status === "active" ? "fill-amber-400 text-amber-400" : "fill-zinc-400 text-zinc-400")}
                aria-hidden="true"
              />
            </span>
            <ChevronDown className="hidden h-4 w-4 text-zinc-400 sm:block" aria-hidden="true" />
          </button>
          {avatarOpen && (
            <div role="menu" aria-label="Account quick menu" className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl shadow-black/40">
              <div className="border-b border-white/10 px-3.5 py-2.5">
                <p className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>Rhea Kapoor</p>
                <p className={cx("truncate text-xs font-normal", TEXT_AUX)}>Growth lead</p>
              </div>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={status === "active"}
                onClick={() => setStatus("active")}
                className={cx("flex h-11 w-full items-center gap-2 px-3.5 text-left text-sm font-normal text-zinc-300 hover:bg-white/[0.06]", FOCUS)}
              >
                <Circle className="h-2.5 w-2.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                Status: Active
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={status === "focus"}
                onClick={() => setStatus("focus")}
                className={cx("flex h-11 w-full items-center gap-2 px-3.5 text-left text-sm font-normal text-zinc-300 hover:bg-white/[0.06]", FOCUS)}
              >
                <Circle className="h-2.5 w-2.5 fill-zinc-400 text-zinc-400" aria-hidden="true" />
                Status: Focus mode
              </button>
            </div>
          )}
        </div>
      </div>

      {newFunnelOpen && <NewFunnelDialog onClose={() => setNewFunnelOpen(false)} />}
    </header>
  );
}

function NewFunnelDialog({ onClose }: { onClose: () => void }) {
  const [startStage, setStartStage] = useState<StageKey>(STAGE_ORDER[0]);
  const [endStage, setEndStage] = useState<StageKey>(STAGE_ORDER[STAGE_ORDER.length - 1]);
  const [created, setCreated] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close dialog" className="absolute inset-0 bg-zinc-950/70" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="new-funnel-title" className="relative z-10 w-full max-w-sm rounded-lg border border-white/10 bg-zinc-900 p-5 shadow-2xl shadow-black/50">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="new-funnel-title" className={cx("text-base font-bold", TEXT_PRIMARY)}>
            New funnel
          </h2>
          <button
            type="button"
            ref={closeRef}
            onClick={onClose}
            className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08]", FOCUS)}
            aria-label="Close new funnel dialog"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {!created ? (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-300">Start stage</span>
              <select
                value={startStage}
                onChange={(e) => setStartStage(e.target.value as StageKey)}
                className={cx("h-11 w-full rounded-md border border-white/10 bg-zinc-950 px-3 text-sm font-normal text-zinc-100", FOCUS)}
              >
                {STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-300">End stage</span>
              <select
                value={endStage}
                onChange={(e) => setEndStage(e.target.value as StageKey)}
                className={cx("h-11 w-full rounded-md border border-white/10 bg-zinc-950 px-3 text-sm font-normal text-zinc-100", FOCUS)}
              >
                {STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setCreated(true)}
              className={cx("flex h-11 w-full items-center justify-center rounded-md bg-amber-400 text-sm font-bold text-zinc-950 hover:bg-amber-300", FOCUS)}
            >
              Create funnel
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="rounded-md bg-amber-400/10 px-3.5 py-3 text-sm font-normal text-amber-300">
              Funnel created: tracking <span className="font-medium text-amber-200">{STAGE_LABEL[startStage]}</span> through{" "}
              <span className="font-medium text-amber-200">{STAGE_LABEL[endStage]}</span>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={cx("flex h-11 w-full items-center justify-center rounded-md border border-white/10 text-sm font-medium text-zinc-200 hover:bg-white/[0.06]", FOCUS)}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
