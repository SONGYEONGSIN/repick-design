"use client";

import { Building2, CreditCard, Plug, ShieldCheck, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FOCUS_RING, cx } from "./ui";

export type SectionId = "general" | "members" | "billing" | "integrations" | "security";

export const SECTIONS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: "general", label: "General", icon: Building2 },
  { id: "members", label: "Members & roles", icon: Users },
  { id: "billing", label: "Billing & usage", icon: CreditCard },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "security", label: "Security", icon: ShieldCheck },
];

/**
 * Second-level settings sub-nav. This is distinct from the app shell's own left sidebar — it
 * lives inside the main content area and controls only `activeSection` (which stacked section
 * below renders); it never touches the app shell's own nav state.
 */
export function SettingsNav({ active, onChange }: { active: SectionId; onChange: (id: SectionId) => void }) {
  return (
    <nav aria-label="Settings sections" className="w-full shrink-0 lg:w-56">
      <ul className="flex flex-col gap-1">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === active;
          return (
            <li key={s.id} className="w-full">
              <button
                type="button"
                onClick={() => onChange(s.id)}
                aria-current={isActive ? "page" : undefined}
                className={cx(
                  "flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors motion-reduce:transition-none",
                  isActive ? "bg-rose-50 text-rose-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                  FOCUS_RING,
                )}
              >
                <Icon size={16} aria-hidden="true" className="shrink-0" />
                {s.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
