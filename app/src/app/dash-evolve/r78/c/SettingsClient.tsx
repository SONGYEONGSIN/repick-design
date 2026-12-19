"use client";

/**
 * Kestrel — workspace settings (settings-type page, not a chart dashboard).
 *
 * State ownership, documented per the brief:
 * - `activeSection` is the ONLY thing the settings sub-nav controls: it picks which single
 *   section below is mounted and rendered (General / Members & roles / Billing & usage /
 *   Integrations / Security). It has no other effect — it does not touch the app shell's own
 *   sidebar/topbar state, which is managed separately in Sidebar/Topbar.
 * - Data that a section owns but that another part of the page needs to read is lifted up to
 *   this component, so it survives switching sections: `members` (Billing's seat-usage math
 *   reads `members.length` so the "N of 20 seats used" copy can never drift out of sync with the
 *   actual member list), `integrations`, `sessions`, `ssoEnabled`, and `invitePanelOpen` (lifted
 *   specifically so the topbar's primary "Invite member" action can jump straight to Members
 *   with the invite panel already open).
 * - Deliberate choice on persistence: that lifted data persists for the whole visit. Each
 *   section's purely transient UI state — the members table's sort/filter, and any inline
 *   remove/revoke confirmation step that's mid-flight — lives inside that section component
 *   itself and is NOT lifted, so because only the active section is mounted, that transient UI
 *   state resets to its default the next time you navigate back to that section. This is a
 *   deliberate "reset ephemeral UI, persist real data" split, not an oversight, and it means a
 *   half-open confirm step can never survive being switched away from.
 */

import { useEffect, useState } from "react";
import { GeneralSection, type GeneralState } from "./sections/GeneralSection";
import { MembersSection } from "./sections/MembersSection";
import { BillingSection } from "./sections/BillingSection";
import { IntegrationsSection } from "./sections/IntegrationsSection";
import { SecuritySection } from "./sections/SecuritySection";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { SettingsNav, type SectionId } from "./SettingsNav";
import { INITIAL_INTEGRATIONS, INITIAL_MEMBERS, INITIAL_SESSIONS, type Member } from "./data";
import { Skeleton } from "./ui";

export default function SettingsClient() {
  const [activeSection, setActiveSection] = useState<SectionId>("general");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [general, setGeneral] = useState<GeneralState>({
    workspaceName: "Acme Robotics",
    timezone: "Pacific Time (US & Canada)",
    logoFileName: null,
  });
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [invitePanelOpen, setInvitePanelOpen] = useState(false);
  const [integrations, setIntegrations] = useState(INITIAL_INTEGRATIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [ssoEnabled, setSsoEnabled] = useState(false);

  // Brief, fixed-delay skeleton for the settings content on first paint — mirrors how a real
  // settings page loads workspace data from the server before rendering it.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 360);
    return () => clearTimeout(t);
  }, []);

  function handleInviteFromTopbar() {
    setActiveSection("members");
    setInvitePanelOpen(true);
  }

  return (
    <div className="flex min-h-dvh bg-zinc-50">
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} onInviteMember={handleInviteFromTopbar} />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl" style={{ fontFamily: "var(--font-display-grotesk)" }}>
              Settings
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">Manage your workspace profile, members, billing and security.</p>
          </div>

          {ready ? (
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              <SettingsNav active={activeSection} onChange={setActiveSection} />

              <div key={activeSection} className="min-w-0 flex-1 motion-safe:animate-[rise_200ms_ease-out]">
                {activeSection === "general" ? <GeneralSection state={general} onChange={setGeneral} /> : null}
                {activeSection === "members" ? (
                  <MembersSection
                    members={members}
                    onAddMember={(m) => setMembers((prev) => [...prev, m])}
                    onRemoveMember={(id) => setMembers((prev) => prev.filter((m) => m.id !== id))}
                    invitePanelOpen={invitePanelOpen}
                    onSetInvitePanelOpen={setInvitePanelOpen}
                  />
                ) : null}
                {activeSection === "billing" ? <BillingSection seatsUsed={members.length} /> : null}
                {activeSection === "integrations" ? (
                  <IntegrationsSection
                    integrations={integrations}
                    onToggle={(id, connected) => setIntegrations((prev) => prev.map((i) => (i.id === id ? { ...i, connected } : i)))}
                  />
                ) : null}
                {activeSection === "security" ? (
                  <SecuritySection
                    sessions={sessions}
                    onRevoke={(id) => setSessions((prev) => prev.filter((s) => s.id !== id))}
                    ssoEnabled={ssoEnabled}
                    onSsoChange={setSsoEnabled}
                  />
                ) : null}
              </div>
            </div>
          ) : (
            <div aria-hidden="true" className="flex flex-col gap-6 lg:flex-row lg:items-start">
              <div className="w-full space-y-2 lg:w-56">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
              <div className="min-w-0 flex-1 space-y-5">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            </div>
          )}
          <p role="status" className="sr-only">
            {ready ? "Settings loaded." : "Loading settings…"}
          </p>
        </main>
      </div>
    </div>
  );
}
