"use client";

/**
 * Signal — trust & safety moderation queue.
 *
 * Selection fan-out trace (read before touching state below):
 *
 * 1. `typeFilter` (All / Listing / Message / Review) narrows the underlying
 *    queue pool. It is read by BOTH the hero stat strip and the card stack
 *    itself (which items exist to advance through) — a deliberate single
 *    shared axis, since both describe "the queue as currently scoped."
 *    Changing it resets `currentIndex` to 0 (documented at the setter).
 * 2. `currentIndex` (advance via action button, keyboard shortcut, or a
 *    rail-jump click) is read by the focused card AND the rail's highlight
 *    together — again one legitimate shared axis, since the rail's job is
 *    literally to show where `currentIndex` is.
 * 3. The rail's hover/focus preview is local, component-scoped state (see
 *    the caption strip below the rail) — never lifted to the page, never
 *    written to `currentIndex`.
 * 4. The hero stat strip has no onClick/selection behavior of its own — it
 *    is purely derived from `filteredQueue`/`decisions` and is not itself a
 *    selection target.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Flag, X } from "lucide-react";
import {
  DECISION_LABEL,
  QUEUE,
  REASON_LABEL,
  TYPE_LABEL,
  type Decision,
  type DecisionAction,
  type FlagType,
  type QueueItem,
} from "./data";
import { DISPLAY_STYLE, FOCUS_RING, formatDate } from "./lib";
import { Badge, Card, CommandPalette, SegmentedControl, Sidebar, Topbar, type CommandAction } from "./components";

type TypeFilter = "all" | FlagType;

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "listing", label: "Listings" },
  { value: "message", label: "Messages" },
  { value: "review", label: "Reviews" },
];

const REASON_TONE: Record<QueueItem["reason"], "counterfeit" | "harassment" | "spam" | "prohibited-item" | "misleading"> = {
  counterfeit: "counterfeit",
  harassment: "harassment",
  spam: "spam",
  "prohibited-item": "prohibited-item",
  misleading: "misleading",
};

export default function Page() {
  const [activeNavId, setActiveNavId] = useState("queue");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [railFocusId, setRailFocusId] = useState<string | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const liveRegionRef = useRef<HTMLDivElement | null>(null);

  const filteredQueue = useMemo(
    () => (typeFilter === "all" ? QUEUE : QUEUE.filter((q) => q.type === typeFilter)),
    [typeFilter],
  );

  function changeTypeFilter(next: TypeFilter) {
    setTypeFilter(next);
    setCurrentIndex(0); // filter is a shared axis with the stack itself — see trace above
  }

  const current = filteredQueue[currentIndex] ?? null;
  const upcoming = filteredQueue.slice(currentIndex + 1, currentIndex + 7);

  function announce(message: string) {
    if (liveRegionRef.current) liveRegionRef.current.textContent = message;
  }

  function advance(action: DecisionAction) {
    if (!current) return;
    setDecisions((prev) => [{ itemId: current.id, action, title: current.title }, ...prev].slice(0, 20));
    announce(`${DECISION_LABEL[action]} ${current.id}. ${filteredQueue.length - currentIndex - 1} remaining.`);
    setCurrentIndex((i) => Math.min(i + 1, filteredQueue.length));
  }

  function jumpTo(itemId: string) {
    const idx = filteredQueue.findIndex((q) => q.id === itemId);
    if (idx >= 0) setCurrentIndex(idx);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (paletteOpen) return;
      const tag = (event.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const key = event.key.toLowerCase();
      if (key === "a") advance("approved");
      else if (key === "r") advance("rejected");
      else if (key === "e") advance("escalated");
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, paletteOpen, currentIndex, filteredQueue]);

  const resolvedToday = decisions.length;
  const escalationRate = resolvedToday === 0 ? 0 : Math.round((decisions.filter((d) => d.action === "escalated").length / resolvedToday) * 100);

  const commandActions: CommandAction[] = [
    { id: "nav-overview", label: "Go to Overview", onRun: () => setActiveNavId("overview") },
    { id: "nav-queue", label: "Go to Review queue", onRun: () => setActiveNavId("queue") },
    { id: "filter-listing", label: "Filter: listings only", onRun: () => changeTypeFilter("listing") },
    { id: "filter-all", label: "Filter: show all types", onRun: () => changeTypeFilter("all") },
    { id: "action-approve", label: "Approve current item", hint: "A", onRun: () => advance("approved") },
    { id: "action-reject", label: "Reject current item", hint: "R", onRun: () => advance("rejected") },
    { id: "action-escalate", label: "Escalate current item", hint: "E", onRun: () => advance("escalated") },
  ];

  return (
    <div className="min-h-dvh bg-zinc-50 lg:flex">
      <Sidebar activeNavId={activeNavId} onNavigate={setActiveNavId} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} searchButtonRef={searchButtonRef} unreadCount={2} />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1700px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 style={DISPLAY_STYLE} className="truncate text-xl font-bold text-zinc-900">
                  Review queue
                </h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-500">Flagged listings, messages and reviews, one decision at a time.</p>
              </div>
              <SegmentedControl ariaLabel="Item type" options={TYPE_OPTIONS} value={typeFilter} onChange={changeTypeFilter} />
            </div>

            {/* ── hero stat strip ── */}
            <Card className="p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Pending in this view</p>
                  <p className="mt-1 text-4xl font-bold tabular-nums text-zinc-900">{Math.max(filteredQueue.length - currentIndex, 0)}</p>
                  <p className="mt-1 text-sm font-normal text-zinc-500">
                    of <span className="font-medium tabular-nums text-zinc-700">{filteredQueue.length}</span> in scope
                  </p>
                </div>
                <div className="flex min-w-0 flex-wrap gap-4">
                  <StatChip label="Resolved today" value={String(resolvedToday)} />
                  <StatChip label="Escalation rate" value={`${escalationRate}%`} />
                  <StatChip label="Avg. decision" value="52s" />
                </div>
              </div>
            </Card>

            <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
              {/* ── focused card, the dominant surface ── */}
              <Card className="min-w-0 p-5 sm:p-6">
                {current ? (
                  <div className="flex min-w-0 flex-col gap-5">
                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <Badge tone="neutral">{TYPE_LABEL[current.type]}</Badge>
                        <Badge tone={REASON_TONE[current.reason]}>{REASON_LABEL[current.reason]}</Badge>
                      </div>
                      <ConfidenceMeter value={current.confidence} />
                    </div>

                    <h2 className="text-lg font-bold leading-snug text-zinc-900">{current.title}</h2>
                    <p className="line-clamp-3 text-sm font-normal leading-relaxed text-zinc-600">{current.excerpt}</p>

                    <div className="flex min-w-0 items-center gap-2.5 border-t border-zinc-100 pt-4">
                      <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-[11px] font-bold text-cyan-800">
                        {current.reporterInitials}
                      </span>
                      <span className="min-w-0 text-xs font-normal text-zinc-500">
                        Reported by <span className="font-medium text-zinc-700">{current.reporterName}</span> · {formatDate(current.submittedDate)}
                      </span>
                      <span className="ml-auto shrink-0 whitespace-nowrap font-mono text-xs text-zinc-500">{current.id}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => advance("approved")}
                        className={`${FOCUS_RING} flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50`}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" /> Approve
                        <KeyHint>A</KeyHint>
                      </button>
                      <button
                        type="button"
                        onClick={() => advance("rejected")}
                        className={`${FOCUS_RING} flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 text-sm font-medium text-white hover:bg-rose-700`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" /> Reject
                        <KeyHint light>R</KeyHint>
                      </button>
                      <button
                        type="button"
                        onClick={() => advance("escalated")}
                        className={`${FOCUS_RING} flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-700 text-sm font-medium text-white hover:bg-cyan-800`}
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" /> Escalate
                        <KeyHint light>E</KeyHint>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[20rem] min-w-0 flex-col items-center justify-center gap-2 text-center">
                    <p className="text-sm font-medium text-zinc-700">Queue clear in this view.</p>
                    <p className="text-sm font-normal text-zinc-500">Switch the type filter above, or check back later.</p>
                  </div>
                )}
              </Card>

              {/* ── rail + recent decisions, independently scoped from the card ── */}
              <div className="flex min-w-0 flex-col gap-6">
                <Card className="min-w-0 p-4">
                  <h2 className="px-1 text-sm font-bold text-zinc-900">Up next</h2>
                  <ul className="mt-2 flex min-w-0 flex-col gap-1">
                    {upcoming.length === 0 ? (
                      <li className="px-1 py-3 text-sm font-normal text-zinc-500">Nothing queued after this.</li>
                    ) : (
                      upcoming.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => jumpTo(item.id)}
                            onMouseEnter={() => setRailFocusId(item.id)}
                            onMouseLeave={() => setRailFocusId((cur) => (cur === item.id ? null : cur))}
                            onFocus={() => setRailFocusId(item.id)}
                            onBlur={() => setRailFocusId((cur) => (cur === item.id ? null : cur))}
                            className={`${FOCUS_RING} flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-zinc-50`}
                          >
                            <span className="shrink-0">
                              <Badge tone={REASON_TONE[item.reason]}>{REASON_LABEL[item.reason]}</Badge>
                            </span>
                            <span className="min-w-0 flex-1 truncate text-sm font-normal text-zinc-700">{item.title}</span>
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                  {/* reserved, fixed-height caption — never an absolutely-positioned
                      overlay, so it never changes this card's scrollable width. */}
                  <div className="mt-2 flex h-9 min-w-0 items-center rounded-md bg-zinc-50 px-2.5 text-xs text-zinc-500">
                    {railFocusId ? (
                      (() => {
                        const item = upcoming.find((u) => u.id === railFocusId);
                        return item ? (
                          <span className="truncate">
                            {TYPE_LABEL[item.type]} · {item.confidence}% confidence
                          </span>
                        ) : null;
                      })()
                    ) : (
                      <span className="truncate text-zinc-500">Hover or focus an item to preview it here.</span>
                    )}
                  </div>
                </Card>

                <Card className="min-w-0 p-4">
                  <h2 className="px-1 text-sm font-bold text-zinc-900">Recent decisions</h2>
                  {decisions.length === 0 ? (
                    <p className="mt-2 px-1 text-sm font-normal text-zinc-500">No decisions yet this session.</p>
                  ) : (
                    <ul className="mt-2 flex min-w-0 flex-col gap-1.5">
                      {decisions.slice(0, 6).map((d, i) => (
                        <li key={`${d.itemId}-${i}`} className="flex min-w-0 items-center gap-2 px-1 py-1 text-sm">
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate font-normal text-zinc-600">{d.title}</span>
                          <span className="shrink-0 whitespace-nowrap text-xs font-medium text-zinc-500">{DECISION_LABEL[d.action]}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>

      <div ref={liveRegionRef} role="status" aria-live="polite" className="sr-only" />
      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} actions={commandActions} /> : null}
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[6.5rem]">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-0.5 text-lg font-bold tabular-nums text-zinc-900">{value}</p>
    </div>
  );
}

function KeyHint({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`ml-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-medium ${
        light ? "border-white/30 text-white/80" : "border-zinc-300 text-zinc-500"
      }`}
    >
      {children}
    </span>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  return (
    <div className="flex shrink-0 items-center gap-2" role="img" aria-label={`Confidence score ${value} percent`}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="#e4e4e7" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="#0e7490"
          strokeWidth="4"
          strokeDasharray={circumference.toFixed(2)}
          strokeDashoffset={offset.toFixed(2)}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      <span style={DISPLAY_STYLE} className="whitespace-nowrap text-sm font-bold tabular-nums text-zinc-900">
        {value}%
      </span>
    </div>
  );
}
