"use client";

import { ChevronDown, LogOut, Rows3, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BRAND, CURRENT_USER, NAV_SECTIONS, WORKSPACES } from "./data";
import { BORDER, cx, FOCUS, HOVER_BG, PANEL_BG, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG, TRANSITION } from "./tokens";
import { Building2Icon, NAV_ICONS, useOutsideClose } from "./ui";

function SidebarContents() {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useOutsideClose(switcherOpen, () => setSwitcherOpen(false));
  const current = WORKSPACES[0];

  return (
    <div className="flex h-full flex-col">
      <div className={cx("flex h-16 shrink-0 items-center gap-2.5 border-b px-4", BORDER)}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-700 text-white">
          <Rows3 size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className={cx("truncate text-sm font-semibold leading-tight", TEXT_STRONG)}>{BRAND.name}</p>
          <p className={cx("truncate text-[11px] font-normal leading-tight", TEXT_MUTED)}>{BRAND.product}</p>
        </div>
      </div>

      <div ref={switcherRef} className="relative shrink-0 border-b px-3 py-3" style={{ borderColor: "#e4e4e7" }}>
        <button
          type="button"
          aria-haspopup="true"
          aria-expanded={switcherOpen}
          onClick={() => setSwitcherOpen((v) => !v)}
          className={cx("flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left", BORDER, HOVER_BG, TRANSITION, FOCUS)}
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600">
            <Building2Icon />
          </span>
          <span className="min-w-0 flex-1">
            <span className={cx("block truncate text-[13px] font-medium", TEXT_STRONG)}>{current.name}</span>
            <span className={cx("block truncate text-[11px] font-normal", TEXT_MUTED)}>{current.plan}</span>
          </span>
          <ChevronDown size={15} aria-hidden="true" className={cx("shrink-0", TEXT_MUTED)} />
        </button>
        {switcherOpen ? (
          <div role="menu" aria-label="Switch workspace" className={cx("absolute left-3 right-3 top-full z-40 mt-1.5 rounded-xl border p-1.5", BORDER, PANEL_BG, "shadow-xl shadow-zinc-900/10")}>
            {WORKSPACES.map((ws) => (
              <button
                key={ws.id}
                type="button"
                role="menuitem"
                onClick={() => setSwitcherOpen(false)}
                className={cx("flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-medium", TEXT_STRONG, HOVER_BG, TRANSITION, FOCUS)}
              >
                <span className="truncate">{ws.name}</span>
                {ws.id === current.id ? <span className="shrink-0 text-[11px] font-normal text-emerald-700">Current</span> : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3" aria-label="Primary">
        {NAV_SECTIONS.map((section) => (
          <div key={section.id} className="mb-4">
            <p className={cx("px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_MUTED_ON_TINT)}>{section.title}</p>
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const Icon = NAV_ICONS[item.iconKey];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={item.disabled}
                      aria-current={item.active ? "page" : undefined}
                      className={cx(
                        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium",
                        TRANSITION,
                        FOCUS,
                        item.disabled
                          ? "cursor-not-allowed text-zinc-300"
                          : item.active
                            ? "bg-emerald-50 text-emerald-700"
                            : cx(TEXT_MUTED, HOVER_BG, "hover:text-zinc-900"),
                      )}
                    >
                      {Icon ? <Icon size={16} aria-hidden="true" className="shrink-0" /> : null}
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.disabled ? <span className="shrink-0 text-[10px] font-normal uppercase tracking-wide text-zinc-300">Soon</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cx("shrink-0 border-t p-3", BORDER)}>
        <button type="button" className={cx("flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left", HOVER_BG, TRANSITION, FOCUS)}>
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-200 text-[12px] font-semibold text-zinc-600">
            {CURRENT_USER.name
              .split(" ")
              .map((p) => p[0])
              .join("")}
          </span>
          <span className="min-w-0 flex-1">
            <span className={cx("block truncate text-[13px] font-medium", TEXT_STRONG)}>{CURRENT_USER.name}</span>
            <span className={cx("block truncate text-[11px] font-normal", TEXT_MUTED)}>{CURRENT_USER.role}</span>
          </span>
          <LogOut size={15} aria-hidden="true" className={cx("shrink-0", TEXT_MUTED)} />
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  // Closing re-applies aria-hidden to this whole subtree on the next render. If focus were still
  // sitting on the element that triggered the close (the X button, the backdrop), that would leave
  // aria-hidden wrapping a focused descendant — an invalid, flagged state — so every close path
  // blurs first and lets focus fall back to the document instead of staying trapped inside.
  function closeAndBlur() {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    onCloseMobile();
  }

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeAndBlur();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileOpen]);

  return (
    <>
      <aside className={cx("hidden w-64 shrink-0 border-r lg:block", BORDER, PANEL_BG)}>
        <div className="sticky top-0 h-dvh">
          <SidebarContents />
        </div>
      </aside>

      <div className={cx("fixed inset-0 z-50 lg:hidden", mobileOpen ? "" : "pointer-events-none")} role="dialog" aria-modal="true" aria-label="Navigation" aria-hidden={!mobileOpen}>
        <button
          type="button"
          tabIndex={mobileOpen ? 0 : -1}
          aria-label="Close navigation"
          onClick={closeAndBlur}
          className={cx("absolute inset-0 cursor-default bg-zinc-900/30", TRANSITION, mobileOpen ? "opacity-100" : "opacity-0")}
        />
        <div className={cx("absolute inset-y-0 left-0 w-72 max-w-[85vw]", PANEL_BG, "shadow-2xl", TRANSITION, mobileOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="absolute right-3 top-3">
            <button type="button" onClick={closeAndBlur} aria-label="Close navigation" className={cx("grid h-9 w-9 place-items-center rounded-lg border", BORDER, HOVER_BG, TRANSITION, FOCUS)}>
              <X size={16} aria-hidden="true" className={TEXT_MUTED} />
            </button>
          </div>
          <SidebarContents />
        </div>
      </div>
    </>
  );
}
