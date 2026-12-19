"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

interface Notice {
  id: number;
  title: string;
  detail: string;
  read: boolean;
}

const INITIAL_NOTICES: Notice[] = [
  { id: 1, title: "SLA breach escalation", detail: "Ember HR Systems remediation window closed over target.", read: false },
  { id: 2, title: "Document uploaded", detail: "Stonegate Identity — penetration test report added.", read: false },
  { id: 3, title: "Reviewer reassigned", detail: "Castlebridge Payments moved to Theo Lindqvist.", read: true },
];

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notices.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors motion-reduce:transition-none hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
      >
        <Bell className="size-4.5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-rose-500" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications"
          className="absolute right-0 top-full z-30 mt-2 w-80 rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 shadow-2xl"
        >
          <div className="flex items-center justify-between px-2.5 py-2">
            <p className="text-[12px] font-medium text-zinc-200">Notifications</p>
            <button
              type="button"
              onClick={() => setNotices((ns) => ns.map((n) => ({ ...n, read: true })))}
              className="text-[11px] font-medium text-rose-300 hover:text-rose-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
            >
              Mark all as read
            </button>
          </div>
          <ul className="space-y-0.5">
            {notices.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setNotices((ns) => ns.map((x) => (x.id === n.id ? { ...x, read: !x.read } : x)))}
                  className="flex w-full min-w-0 items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors motion-reduce:transition-none hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
                >
                  <span
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${n.read ? "bg-zinc-700" : "bg-rose-400"}`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className={`block w-full truncate whitespace-nowrap text-[12px] font-medium ${n.read ? "text-zinc-400" : "text-zinc-100"}`}>
                      {n.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-zinc-400">{n.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
