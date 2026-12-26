"use client";

import { ChevronsUpDown, FileText, PhoneCall, Server, Siren, Workflow, X, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { BRAND, CURRENT_USER, NAV_SECTIONS, WORKSPACES } from "./data";
import { ACCENT_SUBTLE, BORDER, FOCUS, HOVER_BG, PANEL_BG, SURFACE_INSET, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Avatar, useOutsideClose } from "./ui";

const NAV_ICON: Record<string, LucideIcon> = {
  siren: Siren,
  phone: PhoneCall,
  server: Server,
  file: FileText,
  workflow: Workflow,
};

function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const [ws, setWs] = useState(WORKSPACES[0]);
  const ref = useOutsideClose(open, () => setOpen(false));

  return (
    <div ref={ref} className="relative px-3 pt-3">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cx("flex h-11 w-full items-center gap-2 rounded-xl border px-2.5 text-left", BORDER, SURFACE_INSET, HOVER_BG, TRANSITION, FOCUS)}
      >
        <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-md text-[11px] font-semibold", ACCENT_SUBTLE)}>{ws.name.slice(0, 1)}</span>
        <span className="min-w-0 flex-1">
          <span className={cx("block truncate text-sm font-medium", TEXT_PRIMARY)}>{ws.name}</span>
          <span className={cx("block truncate text-[11px] font-normal", TEXT_MUTED)}>{ws.plan}</span>
        </span>
        <ChevronsUpDown size={15} aria-hidden="true" className={TEXT_AUX} />
      </button>

      {open ? (
        <div role="listbox" aria-label="Select workspace" className={cx("absolute left-3 right-3 top-full z-40 mt-1.5 rounded-xl border p-1", BORDER, PANEL_BG, "shadow-xl shadow-black/40")}>
          {WORKSPACES.map((w) => {
            const selected = w.id === ws.id;
            return (
              <button
                key={w.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setWs(w);
                  setOpen(false);
                }}
                className={cx("flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left", TRANSITION, FOCUS, selected ? ACCENT_SUBTLE : HOVER_BG)}
              >
                <span className="min-w-0 flex-1">
                  <span className={cx("block truncate text-sm font-medium", selected ? "text-amber-300" : TEXT_PRIMARY)}>{w.name}</span>
                  <span className={cx("block truncate text-[11px] font-normal", TEXT_AUX)}>{w.plan}</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

// zinc-300 text on this surface satisfies the zinc-400 contrast floor comfortably;
// kept as a local alias so NavRows reads clearly below.
const TEXT_SECONDARY_FALLBACK = "text-zinc-300";

function NavRows({ onNavigate, openIncidentCount }: { onNavigate?: () => void; openIncidentCount: number }) {
  const [active, setActive] = useState("incidents");
  return (
    <nav className="mt-4 flex-1 space-y-4 overflow-y-auto px-3 pb-3" aria-label="Primary">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title}>
          <p className={cx("px-2.5 text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_AUX)}>{section.title}</p>
          <ul className="mt-1.5 space-y-0.5">
            {section.items.map((item) => {
              const Icon = NAV_ICON[item.iconKey];
              const isActive = active === item.id;
              const badgeCount = item.id === "incidents" ? openIncidentCount : null;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(item.id);
                      onNavigate?.();
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={cx(
                      "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm",
                      TRANSITION,
                      FOCUS,
                      isActive ? cx(ACCENT_SUBTLE, "font-medium") : cx("font-normal", TEXT_SECONDARY_FALLBACK, HOVER_BG),
                    )}
                  >
                    <Icon size={16} aria-hidden="true" className={isActive ? "text-amber-300" : TEXT_AUX} />
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                    {badgeCount ? (
                      <span className={cx("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none tabular-nums", isActive ? "bg-amber-400/15 text-amber-300" : cx(SURFACE_INSET, TEXT_AUX))}>
                        {badgeCount}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function UserFooter() {
  return (
    <div className={cx("mt-auto flex items-center gap-2.5 border-t px-3 py-3", BORDER)}>
      <Avatar photoId={CURRENT_USER.avatarId} alt={`${CURRENT_USER.name} avatar`} size={32} />
      <div className="min-w-0 flex-1">
        <p className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{CURRENT_USER.name}</p>
        <p className={cx("truncate text-[11px] font-normal", TEXT_AUX)}>{CURRENT_USER.shiftLabel}</p>
      </div>
      <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">On-call</span>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onCloseMobile, openIncidentCount }: { mobileOpen: boolean; onCloseMobile: () => void; openIncidentCount: number }) {
  return (
    <>
      {mobileOpen ? <button aria-label="Close navigation" onClick={onCloseMobile} className="fixed inset-0 z-40 bg-black/60 lg:hidden" /> : null}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r transition-transform duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:translate-x-0",
          BORDER,
          PANEL_BG,
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-11 shrink-0 items-center justify-between px-4">
          <span className="flex items-center gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-amber-400 text-[11px] font-semibold text-zinc-950">M</span>
            <span className={cx("text-base font-semibold tracking-tight", TEXT_PRIMARY)} style={{ fontFamily: "var(--font-display-grotesk)" }}>
              {BRAND.name}
            </span>
          </span>
          <button type="button" onClick={onCloseMobile} className={cx("grid h-9 w-9 place-items-center rounded-lg lg:hidden", TEXT_AUX, HOVER_BG, TRANSITION, FOCUS)}>
            <X size={16} aria-hidden="true" />
            <span className="sr-only">Close navigation</span>
          </button>
        </div>

        <WorkspaceSwitcher />
        <NavRows onNavigate={onCloseMobile} openIncidentCount={openIncidentCount} />
        <UserFooter />
      </aside>
    </>
  );
}
