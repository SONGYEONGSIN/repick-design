"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CASES,
  CHANNEL_BY_CATEGORY,
  CaseItem,
  Category,
  NOW,
  Severity,
  Status,
} from "./data";
import { activeCases } from "./selectors";
import type { PeriodWindow } from "./selectors";
import type { Density } from "./types";
import { DesktopSidebar, MobileSidebarDrawer, type NavId, type Presence } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { LeftRail } from "./left-rail";
import { Feed } from "./feed";
import { RightPanel } from "./right-panel";
import { StubPanel } from "./stub-panel";
import { NewEscalationPanel, type NewEscalationInput } from "./new-escalation-panel";

const NAV_LABELS: Record<NavId, string> = {
  feed: "Escalation feed",
  fraud: "Fraud signals",
  kyc: "KYC review",
  chargebacks: "Chargebacks",
  analytics: "Analytics",
  playbooks: "Playbooks",
  settings: "Settings",
};

type Overrides = Record<string, Partial<Pick<CaseItem, "status" | "assignee">>>;

const RISK_BASELINE: Record<Severity, number> = { critical: 85, high: 65, medium: 40, low: 15 };

export default function Dashboard() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("feed");
  const [workspace, setWorkspace] = useState("Payments Trust");
  const [presence, setPresence] = useState<Presence>("available");
  const [density, setDensity] = useState<Density>("comfortable");

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [accountStub, setAccountStub] = useState<"profile" | "signout" | null>(null);

  const [period, setPeriod] = useState<PeriodWindow>("7d");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");

  const [createdCases, setCreatedCases] = useState<CaseItem[]>([]);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [focusedId, setFocusedId] = useState<string>(CASES[CASES.length - 1].id);

  // Single source of truth: every summary count, rail metric and detail view reads from this same
  // array, so a status/assignee change made in the right panel is immediately and consistently
  // reflected everywhere else that mentions that case.
  const liveCases = useMemo<CaseItem[]>(() => {
    const base = [...CASES, ...createdCases];
    return base.map((c) => (overrides[c.id] ? { ...c, ...overrides[c.id] } : c));
  }, [createdCases, overrides]);

  const focused = liveCases.find((c) => c.id === focusedId) ?? liveCases[liveCases.length - 1];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navCounts: Record<NavId, number | null> = useMemo(() => {
    const active = activeCases(liveCases);
    return {
      feed: active.length,
      fraud: active.filter((c) => c.category === "fraud_signal").length,
      kyc: active.filter((c) => c.category === "kyc").length,
      chargebacks: active.filter((c) => c.category === "chargeback").length,
      analytics: null,
      playbooks: null,
      settings: null,
    };
  }, [liveCases]);

  function focusCase(id: string) {
    setFocusedId(id);
    setActiveNav("feed");
  }

  function handleNavigate(id: NavId) {
    setActiveNav(id);
    setMobileNavOpen(false);
  }

  function handleUpdateStatus(id: string, status: Status) {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], status } }));
  }

  function handleUpdateAssignee(id: string, assignee: string | null) {
    setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], assignee } }));
  }

  function handleCreate(input: NewEscalationInput) {
    const seq = CASES.length + createdCases.length + 1;
    const id = `ESC-${2200 + seq}`;
    const newCase: CaseItem = {
      id,
      createdAt: NOW.toISOString(),
      category: input.category,
      severity: input.severity,
      status: "open",
      channel: CHANNEL_BY_CATEGORY[input.category],
      assignee: null,
      customerId: `cust_new_${2200 + seq}`,
      customerName: input.customerName,
      title: input.title,
      summary: input.summary,
      riskScore: RISK_BASELINE[input.severity],
    };
    setCreatedCases((prev) => [...prev, newCase]);
    setCategoryFilter("all");
    setSeverityFilter("all");
    focusCase(id);
    setCreateOpen(false);
  }

  const sidebarProps = {
    activeNav,
    onNavigate: handleNavigate,
    counts: navCounts,
    workspace,
    onSwitchWorkspace: setWorkspace,
    presence,
    onSetPresence: setPresence,
  };

  return (
    <div className="flex h-screen min-w-0 overflow-hidden bg-zinc-50">
      <div aria-hidden={accountStub ? true : undefined} inert={accountStub ? true : undefined} className="contents">
      <DesktopSidebar {...sidebarProps} />
      <MobileSidebarDrawer {...sidebarProps} open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={NAV_LABELS[activeNav]}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenCreate={() => setCreateOpen(true)}
          onOpenCase={focusCase}
          onOpenStub={setAccountStub}
          density={density}
          onSetDensity={setDensity}
        />

        <main className="min-w-0 flex-1 overflow-hidden p-4 lg:p-6">
          {activeNav === "feed" ? (
            <div className="grid h-full min-w-0 grid-cols-1 gap-5 overflow-y-auto lg:grid-cols-12 lg:overflow-visible">
              <div className="min-w-0 lg:col-span-3 lg:h-full">
                <LeftRail
                  cases={liveCases}
                  period={period}
                  onSetPeriod={setPeriod}
                  categoryFilter={categoryFilter}
                  onSetCategoryFilter={setCategoryFilter}
                  onFocusCase={focusCase}
                />
              </div>
              <div className="min-w-0 lg:col-span-6 lg:h-full">
                <Feed
                  cases={liveCases}
                  focusedId={focused.id}
                  onFocus={focusCase}
                  categoryFilter={categoryFilter}
                  onSetCategoryFilter={setCategoryFilter}
                  severityFilter={severityFilter}
                  onSetSeverityFilter={setSeverityFilter}
                  density={density}
                />
              </div>
              <div className="min-w-0 lg:col-span-3 lg:h-full">
                <RightPanel
                  cases={liveCases}
                  focused={focused}
                  onFocus={focusCase}
                  onUpdateStatus={handleUpdateStatus}
                  onUpdateAssignee={handleUpdateAssignee}
                />
              </div>
            </div>
          ) : (
            <StubPanel label={NAV_LABELS[activeNav]} onBack={() => setActiveNav("feed")} />
          )}
        </main>
      </div>
      </div>

      <CommandPalette
        open={paletteOpen}
        cases={liveCases}
        onClose={() => setPaletteOpen(false)}
        onSelectCase={focusCase}
        onSetSeverity={setSeverityFilter}
        onSetPeriod={setPeriod}
      />

      <NewEscalationPanel open={createOpen} onClose={() => setCreateOpen(false)} onCreate={handleCreate} />

      {accountStub && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white p-4 lg:p-6">
          <StubPanel
            label={accountStub === "profile" ? "Profile" : "Signed out"}
            onBack={() => setAccountStub(null)}
          />
        </div>
      )}
    </div>
  );
}
