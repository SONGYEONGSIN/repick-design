"use client";

import { ChevronsUpDown, History, LayoutDashboard, ListChecks, Tags, Users2, X, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { BRAND, CURRENT_USER, NAV_SECTIONS, WORKSPACES, type WorkspaceId } from "./data";
import { ACCENT_SUBTLE, HAIRLINE, FOCUS, HOVER_SURFACE, PANEL_BG, SURFACE_SOFT, INK_FAINT, INK_QUIET, INK_PRIMARY, MOTION, cls } from "./theme";
import { PersonAvatar, useClickAway } from "./kit";

const NAV_ICON: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  queue: ListChecks,
  categories: Tags,
  audit: History,
  sellers: Users2,
};

function WorkspacePicker() {
  const [open, setOpen] = useState(false);
  const [wsId, setWsId] = useState<WorkspaceId>(WORKSPACES[0].id);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  const ws = WORKSPACES.find((w) => w.id === wsId) ?? WORKSPACES[0];

  return (
    <div ref={ref} className="relative px-3 pt-3">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cls("flex h-11 w-full items-center gap-2 rounded-xl border px-2.5 text-left", HAIRLINE, SURFACE_SOFT, HOVER_SURFACE, MOTION, FOCUS)}
      >
        <span className={cls("grid h-7 w-7 shrink-0 place-items-center rounded-md text-[11px] font-semibold", ACCENT_SUBTLE)}>{ws.name.slice(0, 1)}</span>
        <span className="min-w-0 flex-1">
          <span className={cls("block truncate text-sm font-medium", INK_PRIMARY)}>{ws.name}</span>
          <span className={cls("block truncate text-[11px] font-normal", INK_QUIET)}>{ws.seat}</span>
        </span>
        <ChevronsUpDown size={15} aria-hidden="true" className={INK_FAINT} />
      </button>

      {open ? (
        <div role="listbox" aria-label="Switch workspace" className={cls("absolute left-3 right-3 top-full z-40 mt-1.5 rounded-xl border p-1", HAIRLINE, PANEL_BG, "shadow-xl shadow-black/40")}>
          {WORKSPACES.map((w) => {
            const selected = w.id === ws.id;
            return (
              <button
                key={w.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setWsId(w.id);
                  setOpen(false);
                }}
                className={cls("flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left", MOTION, FOCUS, selected ? ACCENT_SUBTLE : HOVER_SURFACE)}
              >
                <span className="min-w-0 flex-1">
                  <span className={cls("block truncate text-sm font-medium", selected ? "text-[#14B8A6]" : INK_PRIMARY)}>{w.name}</span>
                  <span className={cls("block truncate text-[11px] font-normal", INK_FAINT)}>{w.seat}</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
      {/* Switching workspaces updates only this label — it does not refetch or
          filter the grading data below, matching this catalog's existing
          convention for a workspace switcher that is present but not wired to
          a second tenant's dataset. */}
    </div>
  );
}

function NavList({ activeId, onNavigate }: { activeId: string; onNavigate: (id: string) => void }) {
  return (
    <nav className="mt-4 flex-1 space-y-4 overflow-y-auto px-3 pb-3" aria-label="Primary">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title}>
          <p className={cls("px-2.5 text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT)}>{section.title}</p>
          <ul className="mt-1.5 space-y-0.5">
            {section.items.map((item) => {
              const Icon = NAV_ICON[item.iconKey];
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cls(
                      "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm",
                      MOTION,
                      FOCUS,
                      isActive ? cls(ACCENT_SUBTLE, "font-medium") : cls("font-normal text-zinc-300", HOVER_SURFACE),
                    )}
                  >
                    <Icon size={16} aria-hidden="true" className={isActive ? "text-[#14B8A6]" : INK_FAINT} />
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                    {item.badge ? (
                      <span className={cls("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none tabular-nums", isActive ? "bg-[#14B8A6]/15 text-[#14B8A6]" : cls(SURFACE_SOFT, INK_FAINT))}>
                        {item.badge}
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
    <div className={cls("mt-auto flex items-center gap-2.5 border-t px-3 py-3", HAIRLINE)}>
      <PersonAvatar photoId={CURRENT_USER.avatarId} alt={`${CURRENT_USER.name} avatar`} size={32} />
      <div className="min-w-0 flex-1">
        <p className={cls("truncate text-sm font-medium", INK_PRIMARY)}>{CURRENT_USER.name}</p>
        <p className={cls("truncate text-[11px] font-normal", INK_FAINT)}>{CURRENT_USER.role}</p>
      </div>
    </div>
  );
}

export default function NavRail({
  mobileOpen,
  onCloseMobile,
  activeId,
  onNavigate,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeId: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <>
      {mobileOpen ? (
        <button aria-label="Close navigation" onClick={onCloseMobile} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />
      ) : null}
      <aside
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
        aria-label={mobileOpen ? "Primary navigation" : undefined}
        className={cls(
          "fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col border-r transition-transform duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:translate-x-0",
          HAIRLINE,
          PANEL_BG,
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-11 shrink-0 items-center justify-between px-4">
          <span className="flex items-center gap-2">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#14B8A6] text-[11px] font-semibold text-[#09090B]">V</span>
            <span className={cls("text-base font-semibold tracking-tight", INK_PRIMARY)}>{BRAND.name}</span>
          </span>
          <button type="button" onClick={onCloseMobile} className={cls("grid h-9 w-9 place-items-center rounded-lg lg:hidden", INK_FAINT, HOVER_SURFACE, MOTION, FOCUS)}>
            <X size={16} aria-hidden="true" />
            <span className="sr-only">Close navigation</span>
          </button>
        </div>

        <WorkspacePicker />
        <NavList
          activeId={activeId}
          onNavigate={(id) => {
            onNavigate(id);
            onCloseMobile();
          }}
        />
        <UserFooter />
      </aside>
    </>
  );
}
