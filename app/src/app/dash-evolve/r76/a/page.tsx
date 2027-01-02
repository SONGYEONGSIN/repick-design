"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Gauge, Timer, Bookmark, Play, Trash2, SquareTerminal } from "lucide-react";
import { Sidebar, type NavKey } from "./_components/Sidebar";
import { Topbar, type Notification } from "./_components/Topbar";
import { QueryBar } from "./_components/QueryBar";
import { Histogram, type HistogramView } from "./_components/Histogram";
import { BucketDetailCard } from "./_components/BucketDetailCard";
import { ResultsTable } from "./_components/ResultsTable";
import { CommandPalette, type PaletteAction } from "./_components/CommandPalette";
import { NewSearchModal } from "./_components/NewSearchModal";
import { Toast } from "./_components/Toast";
import { Card, SegmentedControl, Tabs, ProgressBar, Sparkline } from "./_components/ui";
import { LOG_EVENTS } from "./data";
import { applyFilters, labelFor, makeTokenId, type FilterToken, type FilterField } from "./lib/filters";
import { bucketByHour, avgLatencyByHour } from "./lib/aggregate";

type SavedSearch = {
  id: string;
  name: string;
  tokens: FilterToken[];
};

const PLACEHOLDER_COPY: Record<Exclude<NavKey, "explore">, { title: string; body: string }> = {
  alerts: {
    title: "Alerts",
    body: "Alert routing isn't part of this prototype — the query console on Explore is the focus here.",
  },
  dashboards: {
    title: "Dashboards",
    body: "Saved dashboards aren't part of this prototype — build and pin a query from Explore instead.",
  },
  sources: {
    title: "Sources",
    body: "Source/ingest management isn't part of this prototype — all data here comes from one sample index.",
  },
  settings: {
    title: "Settings",
    body: "Workspace settings aren't part of this prototype.",
  },
};

export default function Page() {
  const [activeNav, setActiveNav] = useState<NavKey>("explore");
  const [workspace, setWorkspace] = useState("Production");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [tokens, setTokens] = useState<FilterToken[]>(() => [
    { id: makeTokenId(), field: "level", value: "error", label: labelFor("level", "error") },
  ]);

  const [tab, setTab] = useState<"live" | "saved">("live");
  const [bucketView, setBucketView] = useState<HistogramView>("volume");
  const [pinnedHour, setPinnedHour] = useState<number | null>(9);

  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [newSearchOpen, setNewSearchOpen] = useState(false);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const savedIdRef = useRef(0);

  const [notifications, setNotifications] = useState<Notification[]>([
    { id: "n1", text: "Error rate on checkout-api crossed 20% in the last hour", time: "08 min ago", read: false },
    { id: "n2", text: "New source connected: notifications-svc", time: "1 hr ago", read: false },
    { id: "n3", text: "Weekly digest for Production is ready", time: "Yesterday", read: true },
  ]);

  const [signedOut, setSignedOut] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  function pushToast(message: string) {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }

  // Global ⌘K / Ctrl+K shortcut for the command palette, in addition to the topbar button.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredEvents = useMemo(() => applyFilters(LOG_EVENTS, tokens), [tokens]);
  const buckets = useMemo(() => bucketByHour(filteredEvents), [filteredEvents]);
  const latencyTrend = useMemo(() => avgLatencyByHour(filteredEvents), [filteredEvents]);

  const totalMatching = filteredEvents.length;
  const totalErrors = filteredEvents.filter((e) => e.level === "error").length;
  const overallRate = totalMatching === 0 ? 0 : Math.round((totalErrors / totalMatching) * 100);
  const avgLatency =
    totalMatching === 0
      ? 0
      : Math.round(filteredEvents.reduce((sum, e) => sum + e.latencyMs, 0) / totalMatching);

  function addToken(field: FilterField, value: string) {
    setTokens((prev) => [...prev, { id: makeTokenId(), field, value, label: labelFor(field, value) }]);
  }
  function removeToken(id: string) {
    setTokens((prev) => prev.filter((t) => t.id !== id));
  }
  function editToken(id: string, value: string) {
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, value, label: labelFor(t.field, value) } : t))
    );
  }

  function handlePaletteAction(action: PaletteAction) {
    if (action.kind === "nav") {
      setActiveNav(action.target);
    } else if (action.kind === "filter") {
      addToken(action.field, action.value);
      setActiveNav("explore");
      setTab("live");
    } else if (action.kind === "new-search") {
      setNewSearchOpen(true);
    } else if (action.kind === "view") {
      setBucketView(action.view);
      setActiveNav("explore");
      setTab("live");
    }
  }

  function saveCurrentSearch(name: string) {
    savedIdRef.current += 1;
    setSavedSearches((prev) => [...prev, { id: `saved-${savedIdRef.current}`, name, tokens }]);
    setNewSearchOpen(false);
    pushToast(`Saved search "${name}" created`);
  }

  function runSavedSearch(s: SavedSearch) {
    setTokens(s.tokens.map((t) => ({ ...t, id: makeTokenId() })));
    setTab("live");
    pushToast(`Running saved search "${s.name}"`);
  }

  function deleteSavedSearch(id: string) {
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
  }

  const h1 = activeNav === "explore" ? "Log Explorer" : PLACEHOLDER_COPY[activeNav].title;

  return (
    <div className="flex min-h-screen bg-zinc-50">
      {/* Inert + aria-hidden while the sign-out overlay covers the screen, so keyboard focus can't
          wander into controls that are visually hidden behind it. */}
      <div className="flex min-w-0 flex-1" aria-hidden={signedOut || undefined} inert={signedOut || undefined}>
      <Sidebar
        active={activeNav}
        onNavigate={(k) => {
          setActiveNav(k);
          setMobileNavOpen(false);
        }}
        workspace={workspace}
        onWorkspaceChange={(w) => {
          setWorkspace(w);
          pushToast(`Switched to ${w} workspace`);
        }}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onProfile={() => pushToast("Opening profile…")}
        onWorkspaceSettings={() => pushToast("Opening workspace settings…")}
        onSignOut={() => setSignedOut(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenCommandPalette={() => setCmdkOpen(true)}
          onNewSearch={() => setNewSearchOpen(true)}
          savedCount={savedSearches.length}
          notifications={notifications}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          onMarkOneRead={(id) =>
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onProfile={() => pushToast("Opening profile…")}
          onWorkspaceSettings={() => pushToast("Opening workspace settings…")}
          onSignOut={() => setSignedOut(true)}
        />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1
                style={{ fontFamily: "var(--font-display-wide)" }}
                className="text-2xl font-semibold text-zinc-900 sm:text-3xl"
              >
                {h1}
              </h1>
              {activeNav === "explore" && (
                <p className="mt-1 text-sm font-normal text-zinc-600">
                  {workspace} workspace &middot; sample index &middot; events bucketed by hour of day
                </p>
              )}
            </div>
          </div>

          {activeNav !== "explore" ? (
            <Card className="flex flex-col items-start gap-3 p-8">
              <p className="text-sm font-normal text-zinc-600">{PLACEHOLDER_COPY[activeNav].body}</p>
              <button
                type="button"
                onClick={() => setActiveNav("explore")}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
              >
                Back to Explore
              </button>
            </Card>
          ) : (
            <div className="grid grid-cols-12 gap-4 sm:gap-6">
              <div className="col-span-12 min-w-0">
                <Card className="p-4 sm:p-5">
                  <h2 className="mb-3 text-sm font-semibold text-zinc-900">Query</h2>
                  <QueryBar tokens={tokens} onAdd={addToken} onRemove={removeToken} onEdit={editToken} />
                </Card>
              </div>

              <div className="col-span-12 min-w-0 sm:col-span-4">
                <Card className="flex h-full flex-col gap-2 p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    Matching events
                  </span>
                  <span
                    style={{ fontFamily: "var(--font-display-wide)" }}
                    className="text-3xl font-semibold tabular-nums text-zinc-900"
                  >
                    {new Intl.NumberFormat("en-US").format(totalMatching)}
                  </span>
                  <span className="text-xs font-normal text-zinc-500">across 24h, all buckets</span>
                </Card>
              </div>
              <div className="col-span-12 min-w-0 sm:col-span-4">
                <Card className="flex h-full flex-col gap-2 p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                    <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                    Error rate
                  </span>
                  <span className="text-3xl font-semibold tabular-nums text-zinc-900">{overallRate}%</span>
                  <ProgressBar pct={overallRate} tone={overallRate >= 25 ? "red" : "blue"} />
                </Card>
              </div>
              <div className="col-span-12 min-w-0 sm:col-span-4">
                <Card className="flex h-full flex-col gap-2 p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                    Avg latency
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-3xl font-semibold tabular-nums text-zinc-900">{avgLatency}</span>
                    <Sparkline values={latencyTrend} />
                  </div>
                  <span className="text-xs font-normal text-zinc-500">ms, trend by hour</span>
                </Card>
              </div>

              <div className="col-span-12 min-w-0">
                <Card className="p-0">
                  <Tabs
                    value={tab}
                    onChange={setTab}
                    tabs={[
                      { value: "live", label: "Live search", panelId: "tabpanel-live" },
                      {
                        value: "saved",
                        label: `Saved searches (${savedSearches.length})`,
                        panelId: "tabpanel-saved",
                      },
                    ]}
                  />

                  {tab === "live" ? (
                    <div
                      id="tabpanel-live"
                      role="tabpanel"
                      aria-labelledby="tab-live"
                      className="grid grid-cols-12 gap-4 p-4 sm:gap-6 sm:p-5"
                    >
                      <div className="col-span-12 min-w-0 lg:col-span-8">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-sm font-semibold text-zinc-900">Event volume</h2>
                          <SegmentedControl
                            aria-label="Chart view"
                            value={bucketView}
                            onChange={setBucketView}
                            options={[
                              { value: "volume", label: "Volume" },
                              { value: "errorRate", label: "Error rate" },
                            ]}
                          />
                        </div>
                        <Histogram buckets={buckets} view={bucketView} onPinHour={setPinnedHour} />
                      </div>
                      <div className="col-span-12 min-w-0 lg:col-span-4">
                        <h2 className="mb-3 text-sm font-semibold text-zinc-900">Bucket detail</h2>
                        <BucketDetailCard
                          pinnedHour={pinnedHour}
                          events={filteredEvents}
                          onClear={() => setPinnedHour(null)}
                        />
                      </div>

                      <div className="col-span-12 min-w-0">
                        <h2 className="mb-3 text-sm font-semibold text-zinc-900">Results</h2>
                        <ResultsTable events={filteredEvents} />
                      </div>
                    </div>
                  ) : (
                    <div
                      id="tabpanel-saved"
                      role="tabpanel"
                      aria-labelledby="tab-saved"
                      className="p-4 sm:p-5"
                    >
                      {savedSearches.length === 0 ? (
                        <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-zinc-300 px-4 py-8 text-center">
                          <Bookmark className="h-5 w-5 text-zinc-400" aria-hidden="true" />
                          <p className="text-sm font-normal text-zinc-500">
                            No saved searches yet. Use &ldquo;New saved search&rdquo; in the top bar to
                            save the current query.
                          </p>
                        </div>
                      ) : (
                        <ul className="flex flex-col gap-2">
                          {savedSearches.map((s) => (
                            <li
                              key={s.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3.5 py-3"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-zinc-900">{s.name}</p>
                                <p className="mt-0.5 truncate text-xs font-normal text-zinc-500">
                                  {s.tokens.length === 0
                                    ? "No filters"
                                    : s.tokens.map((t) => t.label).join(" · ")}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => runSavedSearch(s)}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                                >
                                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                  Run
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete saved search ${s.name}`}
                                  onClick={() => deleteSavedSearch(s.id)}
                                  className="inline-flex items-center justify-center rounded-md border border-zinc-200 p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}
        </main>
      </div>
      </div>

      <CommandPalette open={cmdkOpen} onClose={() => setCmdkOpen(false)} onAction={handlePaletteAction} />
      <NewSearchModal
        open={newSearchOpen}
        tokens={tokens}
        onClose={() => setNewSearchOpen(false)}
        onSave={saveCurrentSearch}
      />
      <Toast message={toast} />

      {signedOut && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white px-4">
          <div className="flex max-w-sm flex-col items-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
              <SquareTerminal className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold text-zinc-900">You&apos;re signed out</h2>
            <p className="text-sm font-normal text-zinc-500">
              This is a prototype sign-out — no session was actually ended.
            </p>
            <button
              type="button"
              onClick={() => setSignedOut(false)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              Sign back in
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
