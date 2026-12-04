"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bell, ChevronsUpDown, LogOut, Settings, UserRound } from "lucide-react";
import { CURRENT_USER, WORKSPACES } from "../lib/data";

type View = "menu" | "profile" | "preferences" | "workspace" | "signedout";

export default function AccountMenu({
  placement,
  workspace,
  setWorkspace,
}: {
  placement: "sidebar" | "topbar";
  workspace: string;
  setWorkspace: (w: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("menu");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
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

  function toggle() {
    setOpen((v) => {
      const next = !v;
      if (next) setView("menu");
      return next;
    });
  }

  return (
    <div className="relative" ref={containerRef}>
      {placement === "sidebar" ? (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors motion-reduce:transition-none hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-[11px] font-medium text-rose-300">
            {CURRENT_USER.initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block w-full truncate whitespace-nowrap text-[12px] font-medium text-zinc-200">{CURRENT_USER.name}</span>
            <span className="block w-full truncate whitespace-nowrap text-[10.5px] text-zinc-400">{CURRENT_USER.role}</span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`${CURRENT_USER.initials} account menu`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-[11.5px] font-medium text-rose-300 transition-colors motion-reduce:transition-none hover:bg-rose-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
        >
          {CURRENT_USER.initials}
        </button>
      )}

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className={[
            "absolute z-30 w-64 rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 shadow-2xl",
            placement === "sidebar" ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2",
          ].join(" ")}
        >
          {view === "menu" && (
            <>
              <div className="px-2.5 py-2">
                <p className="truncate text-[12.5px] font-medium text-zinc-200">{CURRENT_USER.name}</p>
                <p className="truncate text-[11px] text-zinc-400">{CURRENT_USER.role}</p>
              </div>
              <MenuButton icon={UserRound} label="Profile" onClick={() => setView("profile")} />
              <MenuButton icon={Bell} label="Notification preferences" onClick={() => setView("preferences")} />
              <MenuButton icon={ChevronsUpDown} label="Switch workspace" onClick={() => setView("workspace")} />
              <div className="my-1 border-t border-zinc-800" />
              <MenuButton icon={LogOut} label="Sign out" onClick={() => setView("signedout")} tone="danger" />
            </>
          )}

          {view === "profile" && (
            <SubView title="Profile" onBack={() => setView("menu")}>
              <dl className="space-y-2 px-2.5 py-1.5 text-[12px]">
                <div>
                  <dt className="text-zinc-400">Name</dt>
                  <dd className="text-zinc-200">{CURRENT_USER.name}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">Role</dt>
                  <dd className="text-zinc-200">{CURRENT_USER.role}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">Workspace</dt>
                  <dd className="text-zinc-200">{workspace}</dd>
                </div>
              </dl>
            </SubView>
          )}

          {view === "preferences" && (
            <SubView title="Notification preferences" onBack={() => setView("menu")}>
              <ul className="space-y-1 px-1 py-1 text-[12px] text-zinc-300">
                <li className="rounded-lg px-2 py-1.5">Escalation alerts — on</li>
                <li className="rounded-lg px-2 py-1.5">Daily digest — on</li>
                <li className="rounded-lg px-2 py-1.5">New document uploads — off</li>
              </ul>
            </SubView>
          )}

          {view === "workspace" && (
            <SubView title="Switch workspace" onBack={() => setView("menu")}>
              <ul role="listbox" aria-label="Workspaces" className="space-y-0.5 px-1 py-1">
                {WORKSPACES.map((ws) => (
                  <li key={ws}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={ws === workspace}
                      onClick={() => {
                        setWorkspace(ws);
                        setOpen(false);
                      }}
                      className={[
                        "block w-full min-w-0 truncate whitespace-nowrap rounded-md px-2.5 py-2 text-left text-[12px] transition-colors motion-reduce:transition-none",
                        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                        ws === workspace ? "bg-rose-500/15 text-rose-300" : "text-zinc-300 hover:bg-zinc-800",
                      ].join(" ")}
                    >
                      {ws}
                    </button>
                  </li>
                ))}
              </ul>
            </SubView>
          )}

          {view === "signedout" && (
            <div className="px-3 py-4 text-center">
              <p className="text-[12.5px] text-zinc-300">Signed out of this preview.</p>
              <button
                type="button"
                onClick={() => setView("menu")}
                className="mt-3 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium text-rose-300 hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to menu
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  tone = "default",
}: {
  icon: typeof Settings;
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={[
        "flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors motion-reduce:transition-none",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
        tone === "danger" ? "text-rose-400 hover:bg-rose-500/10" : "text-zinc-300 hover:bg-zinc-800",
      ].join(" ")}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate whitespace-nowrap">{label}</span>
    </button>
  );
}

function SubView({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 border-b border-zinc-800 px-1.5 pb-1.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to account menu"
          className="flex size-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
        </button>
        <p className="text-[12px] font-medium text-zinc-200">{title}</p>
      </div>
      <div className="pt-1.5">{children}</div>
    </div>
  );
}
