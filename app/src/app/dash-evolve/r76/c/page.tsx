"use client";

/**
 * Keel — infrastructure status terminal.
 *
 * Single-operator ops console: a dominant service x region latency grid (every cell always
 * shows its reading as text, never hover-only), paired with a persistent cell inspector and a
 * compact alert rail. Light theme only, orange-* reserved for "degraded/at-risk", rose-* used
 * separately for "critical" so orange never doubles up as both signals. No display font: the
 * whole route is set in Pretendard (--font-sans) and leans on size/weight/color for hierarchy.
 *
 * Selection fan-out (read this before touching hoveredCell / pinnedCell):
 *   - `hoveredCell` is set by onMouseEnter/onFocus on a grid cell button and cleared on
 *     onMouseLeave/onBlur. It is read in exactly two places, both inside the grid Card: (1) the
 *     crosshair row/column header highlight, (2) the ephemeral readout line in the grid header.
 *     Nothing outside the grid widget ever reads it.
 *   - `pinnedCell` is set by clicking/Enter-ing a grid cell (toggle), by an alert's "Locate"
 *     button, or by a command-palette "Jump to" command. It is read by the separate Cell
 *     Inspector card (full detail) and, inside the grid, only to draw a persistent pin outline on
 *     the one pinned cell (a selection affordance, not a recompute). The Inspector never reads
 *     `hoveredCell`, and the crosshair readout never reads `pinnedCell` — the two sets of reading
 *     widgets do not overlap, so this is two independently-scoped axes, not one axis described
 *     twice.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from "react";
import {
  Activity,
  Bell,
  BellRing,
  CircleCheck,
  CircleDot,
  Construction,
  Gauge,
  Globe,
  Info,
  KeyRound,
  LogOut,
  OctagonAlert,
  Pin,
  PinOff,
  Search,
  Server,
  Settings,
  ShieldCheck,
  TriangleAlert,
  User,
  X,
} from "lucide-react";
import {
  ALERTS,
  FLEET_UPTIME_30D,
  REGIONS,
  SERVICES,
  TIME_RANGES,
  buildGrid,
  computeCell,
  indexOfRegion,
  indexOfService,
  regionById,
  serviceById,
  type AlertItem,
  type AlertSeverity,
  type CellStatus,
  type ServiceGroup,
} from "./data";

const pctFormatter = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const intFormatter = new Intl.NumberFormat("en-US");

/** Every focusable control shares this: an always-present transparent outline that turns orange
 *  on focus-visible, so there is never an `outline-none` to accidentally cancel a later class. */
const FOCUS_RING =
  "outline outline-2 outline-offset-2 outline-transparent focus-visible:outline-orange-600 transition-[outline-color] motion-reduce:transition-none";

type GroupFilter = "All" | ServiceGroup;
const GROUP_FILTERS: GroupFilter[] = ["All", "Core", "Data", "Edge"];

type SeverityFilter = "all" | AlertSeverity;
const SEVERITY_FILTERS: SeverityFilter[] = ["all", "critical", "warning", "info"];

interface CellRef {
  serviceIndex: number;
  regionIndex: number;
}

const STATUS_META: Record<
  CellStatus,
  { label: string; cellClass: string; iconClass: string; Icon: typeof CircleCheck }
> = {
  healthy: {
    label: "Healthy",
    cellClass: "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300",
    iconClass: "text-zinc-400",
    Icon: CircleCheck,
  },
  degraded: {
    label: "Degraded",
    cellClass: "bg-orange-50 border-orange-300 text-orange-800 hover:border-orange-400",
    iconClass: "text-orange-600",
    Icon: TriangleAlert,
  },
  critical: {
    label: "Critical",
    cellClass: "bg-rose-50 border-rose-300 text-rose-800 hover:border-rose-400",
    iconClass: "text-rose-600",
    Icon: OctagonAlert,
  },
  maintenance: {
    label: "Maintenance",
    cellClass: "bg-white border-dashed border-zinc-300 text-zinc-500 hover:border-zinc-400",
    iconClass: "text-zinc-400",
    Icon: Construction,
  },
};

const SEVERITY_META: Record<AlertSeverity, { label: string; badgeClass: string; Icon: typeof Info }> = {
  critical: { label: "Critical", badgeClass: "bg-rose-50 text-rose-700 border-rose-200", Icon: OctagonAlert },
  warning: { label: "Warning", badgeClass: "bg-orange-50 text-orange-700 border-orange-200", Icon: TriangleAlert },
  info: { label: "Info", badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200", Icon: Info },
};

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: "n-1", title: "Weekly SLA digest ready", detail: "9 services, 6 regions — 3 incidents logged.", timeLabel: "12m ago", read: false },
  { id: "n-2", title: "New teammate joined", detail: "operator_04 was added to the on-call rotation.", timeLabel: "1h ago", read: false },
  { id: "n-3", title: "Export completed", detail: "7d latency export finished generating.", timeLabel: "5h ago", read: true },
];

const ACCOUNT_ITEMS = [
  { id: "profile", label: "Profile", Icon: User },
  { id: "keys", label: "API keys", Icon: KeyRound },
  { id: "settings", label: "Workspace settings", Icon: Settings },
  { id: "signout", label: "Sign out", Icon: LogOut },
] as const;

interface PaletteCommand {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

/** Fixed-height CSS bar, no SVG: height is a plain percentage of a shared max, floor of 6% so a
 *  near-zero reading still renders a visible sliver instead of disappearing. */
function barHeightPct(value: number, max: number): number {
  if (max <= 0) return 6;
  return Math.max(6, Math.round((value / max) * 100));
}

export default function Page() {
  const [rangeIndex, setRangeIndex] = useState(0);
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("All");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [hoveredCell, setHoveredCell] = useState<CellRef | null>(null);
  const [pinnedCell, setPinnedCell] = useState<CellRef | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [bellOpen, setBellOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [statusLine, setStatusLine] = useState("Signed in as operator_01.");

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteActive, setPaletteActive] = useState(0);

  const bellRef = useRef<HTMLButtonElement | null>(null);
  const bellPopoverRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLButtonElement | null>(null);
  const accountPopoverRef = useRef<HTMLDivElement | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const paletteInputRef = useRef<HTMLInputElement | null>(null);
  const cellRefs = useRef<Array<Array<HTMLButtonElement | null>>>(
    SERVICES.map(() => REGIONS.map(() => null)),
  );

  const range = TIME_RANGES[rangeIndex];
  const grid = useMemo(() => buildGrid(rangeIndex), [rangeIndex]);

  const visibleServiceIndices = useMemo(
    () => SERVICES.map((_, i) => i).filter((i) => groupFilter === "All" || SERVICES[i].group === groupFilter),
    [groupFilter],
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredAlerts = useMemo(
    () => (severityFilter === "all" ? ALERTS : ALERTS.filter((a) => a.severity === severityFilter)),
    [severityFilter],
  );
  const severityCounts: Record<SeverityFilter, number> = {
    all: ALERTS.length,
    critical: ALERTS.filter((a) => a.severity === "critical").length,
    warning: ALERTS.filter((a) => a.severity === "warning").length,
    info: ALERTS.filter((a) => a.severity === "info").length,
  };
  const openIncidentCount = severityCounts.critical + severityCounts.warning;

  const pinnedService = pinnedCell ? SERVICES[pinnedCell.serviceIndex] : null;
  const pinnedRegion = pinnedCell ? REGIONS[pinnedCell.regionIndex] : null;
  const pinnedCellData = pinnedCell ? grid.cells[pinnedCell.serviceIndex][pinnedCell.regionIndex] : null;
  const pinnedMeta = pinnedCellData ? STATUS_META[pinnedCellData.status] : null;
  const hoveredCellData = hoveredCell ? grid.cells[hoveredCell.serviceIndex][hoveredCell.regionIndex] : null;
  const hoveredMeta = hoveredCellData ? STATUS_META[hoveredCellData.status] : null;
  const hoveredService = hoveredCell ? SERVICES[hoveredCell.serviceIndex] : null;
  const hoveredRegion = hoveredCell ? REGIONS[hoveredCell.regionIndex] : null;

  // Independent of the globally-selected range: re-derives the pinned cell's reading for all
  // four ranges directly via `computeCell`, so the mini chart below never has to borrow from a
  // second full grid build.
  const pinnedReadings = useMemo(() => {
    if (!pinnedCell) return [];
    return TIME_RANGES.map((_, ri) => computeCell(pinnedCell.serviceIndex, pinnedCell.regionIndex, ri));
  }, [pinnedCell]);
  const pinnedMax = Math.max(1, ...pinnedReadings.map((r) => r.latencyMs));

  const closeBell = useCallback(() => setBellOpen(false), []);
  const closeAccount = useCallback(() => setAccountOpen(false), []);

  useEffect(() => {
    if (!bellOpen) return;
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      if (bellPopoverRef.current?.contains(target) || bellRef.current?.contains(target)) return;
      closeBell();
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        closeBell();
        bellRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [bellOpen, closeBell]);

  useEffect(() => {
    if (!accountOpen) return;
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      if (accountPopoverRef.current?.contains(target) || accountRef.current?.contains(target)) return;
      closeAccount();
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        closeAccount();
        accountRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen, closeAccount]);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    setPaletteQuery("");
    setPaletteActive(0);
    searchButtonRef.current?.focus();
  }, []);

  const commands: PaletteCommand[] = useMemo(
    () => [
      ...TIME_RANGES.map((r, i) => ({
        id: `range-${r.key}`,
        label: `Set time range: ${r.fullLabel}`,
        hint: "Time range",
        run: () => setRangeIndex(i),
      })),
      ...GROUP_FILTERS.map((g) => ({
        id: `group-${g}`,
        label: `Show service group: ${g}`,
        hint: "Grid filter",
        run: () => setGroupFilter(g),
      })),
      {
        id: "severity-critical",
        label: "Show only critical alerts",
        hint: "Alert rail",
        run: () => setSeverityFilter("critical"),
      },
      {
        id: "severity-all",
        label: "Show all alerts",
        hint: "Alert rail",
        run: () => setSeverityFilter("all"),
      },
      {
        id: "jump-payments",
        label: "Jump to Payments Core x AP Southeast",
        hint: "Cell inspector",
        run: () => setPinnedCell({ serviceIndex: indexOfService("payments-core"), regionIndex: indexOfRegion("apse1") }),
      },
      {
        id: "jump-search",
        label: "Jump to Search Index x AP Northeast",
        hint: "Cell inspector",
        run: () => setPinnedCell({ serviceIndex: indexOfService("search-index"), regionIndex: indexOfRegion("apne1") }),
      },
      {
        id: "mark-read",
        label: "Mark all notifications read",
        hint: "Account",
        run: () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
      },
    ],
    [],
  );

  const filteredCommands = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  }, [commands, paletteQuery]);

  const openPalette = useCallback(() => {
    setPaletteOpen(true);
    setPaletteActive(0);
  }, []);

  useEffect(() => {
    function onGlobalKey(e: globalThis.KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteActive(0);
      }
    }
    document.addEventListener("keydown", onGlobalKey);
    return () => document.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    if (paletteOpen) paletteInputRef.current?.focus();
  }, [paletteOpen]);

  function runCommand(cmd: PaletteCommand) {
    cmd.run();
    closePalette();
  }

  function handlePaletteKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      closePalette();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setPaletteActive((i) => Math.min(i + 1, Math.max(filteredCommands.length - 1, 0)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setPaletteActive((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filteredCommands[paletteActive];
      if (cmd) runCommand(cmd);
    }
  }

  function toggleAccountItem(id: string, label: string) {
    setAccountOpen(false);
    accountRef.current?.focus();
    setStatusLine(id === "signout" ? "Signed out of operator_01." : `Opened: ${label}.`);
  }

  function handleCellKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>, serviceIndex: number, regionIndex: number) {
    const key = e.key;
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
    e.preventDefault();
    const pos = visibleServiceIndices.indexOf(serviceIndex);
    let targetService = serviceIndex;
    let targetRegion = regionIndex;
    if (key === "ArrowDown") targetService = visibleServiceIndices[Math.min(pos + 1, visibleServiceIndices.length - 1)];
    if (key === "ArrowUp") targetService = visibleServiceIndices[Math.max(pos - 1, 0)];
    if (key === "ArrowRight") targetRegion = Math.min(regionIndex + 1, REGIONS.length - 1);
    if (key === "ArrowLeft") targetRegion = Math.max(regionIndex - 1, 0);
    cellRefs.current[targetService]?.[targetRegion]?.focus();
  }

  function togglePin(serviceIndex: number, regionIndex: number) {
    setPinnedCell((prev) =>
      prev && prev.serviceIndex === serviceIndex && prev.regionIndex === regionIndex
        ? null
        : { serviceIndex, regionIndex },
    );
  }

  function locateAlert(alert: AlertItem) {
    const serviceIndex = indexOfService(alert.serviceId);
    const regionIndex = indexOfRegion(alert.regionId);
    if (serviceIndex < 0 || regionIndex < 0) return;
    if (groupFilter !== "All" && SERVICES[serviceIndex].group !== groupFilter) {
      setGroupFilter("All");
    }
    setPinnedCell({ serviceIndex, regionIndex });
    requestAnimationFrame(() => cellRefs.current[serviceIndex]?.[regionIndex]?.focus());
  }

  return (
    <div className="min-h-screen bg-white">
      <a
        href="#grid-heading"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white ${FOCUS_RING}`}
      >
        Skip to status grid
      </a>

      {/* ---------------------------------------------------------------- top bar ---- */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white">
              <Gauge className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <h1 className="truncate text-[15px] font-semibold text-zinc-900">Keel</h1>
              <span className="truncate text-xs font-normal text-zinc-500">Infrastructure status terminal</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              ref={searchButtonRef}
              onClick={openPalette}
              className={`hidden items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-zinc-500 hover:bg-zinc-100 sm:flex ${FOCUS_RING}`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-normal">Search commands</span>
              <kbd className="ml-1 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open command palette"
              className={`flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:bg-zinc-50 sm:hidden ${FOCUS_RING}`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative">
              <button
                type="button"
                ref={bellRef}
                onClick={() => setBellOpen((v) => !v)}
                aria-haspopup="dialog"
                aria-expanded={bellOpen}
                aria-label={`Notifications, ${unreadCount} unread`}
                className={`relative flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                {unreadCount > 0 ? (
                  <BellRing className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bell className="h-4 w-4" aria-hidden="true" />
                )}
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                    {intFormatter.format(unreadCount)}
                  </span>
                ) : null}
              </button>
              {bellOpen ? (
                <div
                  ref={bellPopoverRef}
                  role="dialog"
                  aria-label="Notifications"
                  className="fixed right-4 top-16 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-zinc-200 bg-white p-2 shadow-lg"
                >
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-semibold text-zinc-900">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                      className={`rounded px-2 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50 ${FOCUS_RING}`}
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {notifications.map((n) => (
                      <li key={n.id} className="rounded-md px-2 py-2 hover:bg-zinc-50">
                        <div className="flex items-start gap-2">
                          <CircleDot
                            className={`mt-0.5 h-3 w-3 shrink-0 ${n.read ? "text-zinc-300" : "text-orange-500"}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-zinc-800">{n.title}</p>
                            <p className="text-xs font-normal text-zinc-500">{n.detail}</p>
                            <p className="mt-0.5 text-[11px] font-normal text-zinc-500">{n.timeLabel}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="relative">
              <button
                type="button"
                ref={accountRef}
                onClick={() => setAccountOpen((v) => !v)}
                aria-haspopup="dialog"
                aria-expanded={accountOpen}
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white hover:bg-zinc-800 ${FOCUS_RING}`}
              >
                {/* No aria-label: accessible name comes from this content, so it always contains
                    the visible "O1" initials. */}
                <span className="sr-only font-normal">Open account menu, </span>
                O1
              </button>
              {accountOpen ? (
                <div
                  ref={accountPopoverRef}
                  role="dialog"
                  aria-label="Account"
                  className="fixed right-4 top-16 z-40 w-56 max-w-[calc(100vw-2rem)] rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
                >
                  <div className="px-2.5 py-2">
                    <p className="text-sm font-medium text-zinc-900">operator_01</p>
                    <p className="text-xs font-normal text-zinc-500">On-call · primary</p>
                  </div>
                  <div role="separator" className="my-1 h-px bg-zinc-100" />
                  {ACCOUNT_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAccountItem(item.id, item.label)}
                      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <item.Icon className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {statusLine}
        </p>
      </header>

      {/* ---------------------------------------------------------------- main ---- */}
      <main className="grid grid-cols-1 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
        {/* stat strip */}
        <section className="min-w-0 lg:col-span-12">
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">Fleet overview</h2>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-normal text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Fleet uptime (30d)
              </dt>
              <dd className="mt-1.5 text-right text-2xl font-semibold tabular-nums text-zinc-900">
                {pctFormatter.format(FLEET_UPTIME_30D)}%
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-normal text-zinc-500">
                <OctagonAlert className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Open incidents
              </dt>
              <dd className="mt-1.5 text-right text-2xl font-semibold tabular-nums text-zinc-900">
                {intFormatter.format(openIncidentCount)}
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-normal text-zinc-500">
                <Activity className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Avg p99 ({range.label})
              </dt>
              <dd className="mt-1.5 text-right text-2xl font-semibold tabular-nums text-zinc-900">
                {intFormatter.format(grid.avgLatency)}
                <span className="text-sm font-normal text-zinc-500">ms</span>
              </dd>
            </div>
            <div className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs font-normal text-zinc-500">
                <TriangleAlert className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                Degraded cells ({range.label})
              </dt>
              <dd className="mt-1.5 text-right text-2xl font-semibold tabular-nums text-zinc-900">
                {intFormatter.format(grid.degradedCount)}
              </dd>
            </div>
          </dl>
        </section>

        {/* toolbar */}
        <section className="min-w-0 flex flex-wrap items-center justify-between gap-3 lg:col-span-12">
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5"
          >
            {TIME_RANGES.map((r, i) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={rangeIndex === i}
                onClick={() => setRangeIndex(i)}
                className={`rounded px-3 py-1.5 text-xs font-medium ${FOCUS_RING} ${
                  rangeIndex === i ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Service group"
            className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 p-0.5"
          >
            {GROUP_FILTERS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={groupFilter === g}
                onClick={() => setGroupFilter(g)}
                className={`rounded px-3 py-1.5 text-xs font-medium ${FOCUS_RING} ${
                  groupFilter === g ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* grid card */}
        <section className="min-w-0 lg:col-span-8">
          <div className="rounded-lg border border-zinc-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3">
              <h2 id="grid-heading" className="text-sm font-semibold text-zinc-900">
                Service x region latency
              </h2>
              <div className="flex min-w-0 items-center gap-1.5 text-xs" aria-live="polite">
                {hoveredCellData && hoveredService && hoveredRegion && hoveredMeta ? (
                  <>
                    <hoveredMeta.Icon className={`h-3.5 w-3.5 ${hoveredMeta.iconClass}`} aria-hidden="true" />
                    <span className="font-medium text-zinc-700">{hoveredService.name}</span>
                    <span className="font-normal text-zinc-500">·</span>
                    <span className="font-normal text-zinc-500">{hoveredRegion.code}</span>
                    <span className="font-normal text-zinc-500">·</span>
                    <span className="font-semibold tabular-nums text-zinc-800">
                      {hoveredCellData.status === "maintenance" ? "—" : `${intFormatter.format(hoveredCellData.latencyMs)}ms`}
                    </span>
                    <span className="font-normal text-zinc-500">{hoveredMeta.label}</span>
                  </>
                ) : (
                  <span className="font-normal text-zinc-500">Hover or focus a cell for a quick read</span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] table-fixed border-collapse text-sm">
                <colgroup>
                  <col style={{ width: "22%" }} />
                  {REGIONS.map((r) => (
                    <col key={r.id} style={{ width: `${78 / REGIONS.length}%` }} />
                  ))}
                </colgroup>
                <thead>
                  <tr className="border-b border-zinc-100">
                    <th scope="col" className="sticky left-0 z-10 bg-white px-3 py-2 text-left">
                      <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Service</span>
                    </th>
                    {REGIONS.map((r, ri) => (
                      <th
                        key={r.id}
                        scope="col"
                        className={`px-2 py-2 text-center transition-colors motion-reduce:transition-none ${
                          hoveredCell?.regionIndex === ri ? "bg-zinc-50" : ""
                        }`}
                      >
                        <span className="block truncate text-[11px] font-medium text-zinc-500">{r.code}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleServiceIndices.map((si) => {
                    const service = SERVICES[si];
                    return (
                      <tr key={service.id} className="border-b border-zinc-50 last:border-0">
                        <th
                          scope="row"
                          className={`sticky left-0 z-10 bg-white px-3 py-2 text-left transition-colors motion-reduce:transition-none ${
                            hoveredCell?.serviceIndex === si ? "bg-zinc-50" : ""
                          }`}
                        >
                          <span className="block truncate text-xs font-medium text-zinc-700">{service.name}</span>
                          <span className="block text-[10px] font-normal text-zinc-500">{service.group}</span>
                        </th>
                        {REGIONS.map((region, ri) => {
                          const cell = grid.cells[si][ri];
                          const meta = STATUS_META[cell.status];
                          const isPinned = pinnedCell?.serviceIndex === si && pinnedCell?.regionIndex === ri;
                          return (
                            <td key={region.id} className="p-1 align-middle">
                              <button
                                type="button"
                                ref={(el) => {
                                  cellRefs.current[si][ri] = el;
                                }}
                                onMouseEnter={() => setHoveredCell({ serviceIndex: si, regionIndex: ri })}
                                onMouseLeave={() => setHoveredCell(null)}
                                onFocus={() => setHoveredCell({ serviceIndex: si, regionIndex: ri })}
                                onBlur={() => setHoveredCell(null)}
                                onClick={() => togglePin(si, ri)}
                                onKeyDown={(e) => handleCellKeyDown(e, si, ri)}
                                aria-pressed={isPinned}
                                className={`relative flex w-full flex-col items-center justify-center gap-0.5 rounded-md border px-1.5 py-2 ${meta.cellClass} ${FOCUS_RING} ${
                                  isPinned ? "border-2 border-orange-500" : "border"
                                }`}
                              >
                                {/* No aria-label here: the accessible name is computed from this
                                    button's own text content, so it automatically contains the
                                    visible value below. These sr-only spans add context (service,
                                    region, status word, pinned state) without an aria-label that
                                    could drift out of sync with what's rendered. */}
                                <span className="sr-only font-normal">
                                  {service.name}, {region.code}:{" "}
                                </span>
                                {isPinned ? (
                                  <Pin className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-orange-600" aria-hidden="true" />
                                ) : null}
                                <meta.Icon className={`h-3 w-3 ${meta.iconClass}`} aria-hidden="true" />
                                {cell.status === "maintenance" ? (
                                  <span className="text-[10px] font-semibold tracking-wide">MAINT</span>
                                ) : (
                                  <span className="text-xs font-semibold tabular-nums">
                                    {intFormatter.format(cell.latencyMs)}
                                    <span className="text-[9px] font-normal">ms</span>
                                  </span>
                                )}
                                <span className="sr-only font-normal">
                                  {" "}
                                  {meta.label}
                                  {isPinned ? ", pinned" : ""}
                                </span>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 px-4 py-2.5">
              {(Object.keys(STATUS_META) as CellStatus[]).map((status) => {
                const meta = STATUS_META[status];
                return (
                  <span key={status} className="flex items-center gap-1.5 text-[11px] font-normal text-zinc-500">
                    <meta.Icon className={`h-3 w-3 ${meta.iconClass}`} aria-hidden="true" />
                    {meta.label}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        {/* right column: cell inspector + alert rail */}
        <div className="min-w-0 flex flex-col gap-4 lg:col-span-4 lg:gap-6">
          <section className="min-w-0 rounded-lg border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-zinc-900">Cell inspector</h2>
              {pinnedCell ? (
                <button
                  type="button"
                  onClick={() => setPinnedCell(null)}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <PinOff className="h-3 w-3" aria-hidden="true" />
                  Unpin
                </button>
              ) : null}
            </div>
            {pinnedCellData && pinnedService && pinnedRegion && pinnedMeta ? (
              <div className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">{pinnedService.name}</p>
                    <p className="text-xs font-normal text-zinc-500">
                      {pinnedRegion.name} · {pinnedRegion.code}
                    </p>
                  </div>
                  <span
                    className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                      pinnedMeta.label === "Healthy"
                        ? "border-zinc-200 bg-zinc-50 text-zinc-600"
                        : pinnedMeta.label === "Degraded"
                          ? "border-orange-200 bg-orange-50 text-orange-700"
                          : pinnedMeta.label === "Critical"
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-zinc-200 bg-white text-zinc-500"
                    }`}
                  >
                    <pinnedMeta.Icon className="h-3 w-3" aria-hidden="true" />
                    {pinnedMeta.label}
                  </span>
                </div>

                <p className="mt-3 text-right text-3xl font-semibold tabular-nums text-zinc-900">
                  {pinnedCellData.status === "maintenance" ? "—" : intFormatter.format(pinnedCellData.latencyMs)}
                  <span className="text-base font-normal text-zinc-500"> ms · {range.label}</span>
                </p>

                <div className="mt-4 flex items-end gap-2" role="group" aria-label="Latency by time range">
                  {TIME_RANGES.map((r, i) => {
                    const reading = pinnedReadings[i];
                    const isCurrent = i === rangeIndex;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => setRangeIndex(i)}
                        aria-pressed={isCurrent}
                        aria-label={`${r.fullLabel}: ${reading.status === "maintenance" ? "maintenance" : `${reading.latencyMs} ms`}`}
                        className={`flex flex-1 flex-col items-center gap-1 rounded-md px-1 py-1.5 ${FOCUS_RING} ${
                          isCurrent ? "bg-zinc-50" : "hover:bg-zinc-50"
                        }`}
                      >
                        <span className="text-[10px] font-semibold tabular-nums text-zinc-700">
                          {reading.status === "maintenance" ? "—" : intFormatter.format(reading.latencyMs)}
                        </span>
                        <span className="flex h-16 w-full items-end justify-center">
                          <span
                            style={{ height: `${barHeightPct(reading.latencyMs, pinnedMax)}%` }}
                            className={`w-3 rounded-t-sm transition-[height] motion-reduce:transition-none ${
                              reading.status === "critical"
                                ? "bg-rose-500"
                                : reading.status === "degraded"
                                  ? "bg-orange-400"
                                  : isCurrent
                                    ? "bg-zinc-700"
                                    : "bg-zinc-300"
                            }`}
                          />
                        </span>
                        <span className="text-[10px] font-normal text-zinc-500">{r.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-md bg-zinc-50 px-3 py-2">
                  <span className="text-xs font-normal text-zinc-500">30-day uptime</span>
                  <span className="text-xs font-semibold tabular-nums text-zinc-800">
                    {pctFormatter.format(pinnedService.uptime30d)}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="px-4 py-6 text-center">
                <Server className="mx-auto h-5 w-5 text-zinc-300" aria-hidden="true" />
                <p className="mt-2 text-xs font-normal text-zinc-500">
                  Select a cell to pin its detail here. Click any grid cell, or focus it and press Enter.
                </p>
              </div>
            )}
          </section>

          <section className="min-w-0 rounded-lg border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-zinc-900">Active alerts</h2>
              <span className="text-xs font-normal text-zinc-500">{intFormatter.format(filteredAlerts.length)} shown</span>
            </div>
            <div
              role="group"
              aria-label="Filter alerts by severity"
              className="flex flex-wrap gap-1.5 border-b border-zinc-100 px-4 py-2.5"
            >
              {SEVERITY_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={severityFilter === s}
                  onClick={() => setSeverityFilter(s)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${FOCUS_RING} ${
                    severityFilter === s
                      ? "border-zinc-800 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50"
                  }`}
                >
                  {s === "all" ? "All" : SEVERITY_META[s].label} ({intFormatter.format(severityCounts[s])})
                </button>
              ))}
            </div>
            <ul className="flex flex-col divide-y divide-zinc-50">
              {filteredAlerts.map((alert) => {
                const meta = SEVERITY_META[alert.severity];
                const service = serviceById(alert.serviceId);
                const region = regionById(alert.regionId);
                return (
                  <li key={alert.id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                      >
                        <meta.Icon className="h-3 w-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <span className="shrink-0 text-[11px] font-normal text-zinc-500">{alert.timeLabel}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-zinc-800">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] font-normal text-zinc-500">{alert.detail}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-normal text-zinc-500">
                        <Globe className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />
                        <span className="truncate font-normal">
                          {service?.name} · {region?.code}
                        </span>
                      </div>
                      <Sparkline points={alert.trend} severity={alert.severity} />
                    </div>
                    <button
                      type="button"
                      onClick={() => locateAlert(alert)}
                      className={`mt-2 flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-orange-700 hover:bg-orange-50 ${FOCUS_RING}`}
                    >
                      <Pin className="h-3 w-3" aria-hidden="true" />
                      Locate on grid
                    </button>
                  </li>
                );
              })}
              {filteredAlerts.length === 0 ? (
                <li className="px-4 py-6 text-center text-xs font-normal text-zinc-500">No alerts match this filter.</li>
              ) : null}
            </ul>
          </section>
        </div>
      </main>

      {paletteOpen ? (
        <CommandPalette
          query={paletteQuery}
          onQueryChange={(v) => {
            setPaletteQuery(v);
            setPaletteActive(0);
          }}
          onKeyDown={handlePaletteKeyDown}
          onClose={closePalette}
          commands={filteredCommands}
          activeIndex={paletteActive}
          onHoverIndex={setPaletteActive}
          onRun={runCommand}
          inputRef={paletteInputRef}
        />
      ) : null}
    </div>
  );
}

function Sparkline({ points, severity }: { points: number[]; severity: AlertSeverity }) {
  const width = 56;
  const height = 18;
  const max = Math.max(...points, 0.01);
  const step = width / Math.max(points.length - 1, 1);
  const coords = points.map((p, i) => `${(i * step).toFixed(1)},${(height - (p / max) * (height - 2)).toFixed(1)}`);
  const strokeClass =
    severity === "critical" ? "stroke-rose-500" : severity === "warning" ? "stroke-orange-500" : "stroke-zinc-400";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="shrink-0">
      <polyline
        points={coords.join(" ")}
        fill="none"
        className={strokeClass}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CommandPalette({
  query,
  onQueryChange,
  onKeyDown,
  onClose,
  commands,
  activeIndex,
  onHoverIndex,
  onRun,
  inputRef,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLInputElement>) => void;
  onClose: () => void;
  commands: PaletteCommand[];
  activeIndex: number;
  onHoverIndex: (i: number) => void;
  onRun: (cmd: PaletteCommand) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/30 px-4 pt-[12vh]">
      {/* Backdrop: mouse-only dismiss. Kept out of the tab order (Escape and the visible close
          button already cover keyboard users) so it never becomes an invisible, unlabeled stop. */}
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl"
      >
        <div className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a command..."
            aria-label="Command palette search"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="palette-listbox"
            aria-activedescendant={commands[activeIndex] ? `palette-option-${commands[activeIndex].id}` : undefined}
            className={`w-full bg-transparent text-sm font-normal text-zinc-800 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {/* role="listbox" goes on this wrapper div, never directly on the <ul>, which keeps its
            plain native list semantics. */}
        <div role="listbox" id="palette-listbox" aria-label="Commands">
          <ul className="max-h-72 overflow-y-auto p-1.5">
            {commands.length === 0 ? (
              <li className="px-3 py-6 text-center text-xs font-normal text-zinc-500">No matching commands.</li>
            ) : (
              commands.map((cmd, i) => (
                <li key={cmd.id}>
                  <button
                    type="button"
                    id={`palette-option-${cmd.id}`}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => onHoverIndex(i)}
                    onClick={() => onRun(cmd)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left ${FOCUS_RING} ${
                      i === activeIndex ? "bg-orange-50" : "hover:bg-zinc-50"
                    }`}
                  >
                    <span className="truncate text-sm font-normal text-zinc-800">{cmd.label}</span>
                    <span className="shrink-0 text-[11px] font-normal text-zinc-600">{cmd.hint}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
