"use client";

import { useCallback, useMemo, useState } from "react";
import { CalendarDays, Newspaper } from "lucide-react";
import {
  CURRENT_WEEK_DAYS,
  SEED_ITEMS,
  TODAY,
  makeDraftId,
  nextAvailableSlot,
  type BacklogStage,
  type Channel,
  type ContentItem,
} from "./data";
import StatStrip from "./StatStrip";
import CalendarPane from "./CalendarPane";
import BoardRail from "./BoardRail";

/**
 * Top-level state owner. `items` is the one real shared domain model (every post/draft, its
 * stage and date) and is intentionally shared between the calendar and the board rail — that's
 * the product's actual data, not a "selection" construct. The two interaction axes that *do*
 * behave like a selection (`selectedDay`, `focusChannel`) are owned here only because the day
 * button and the channel chips both live inside CalendarPane; each is still wired to touch only
 * its own narrow slice of the UI (see the scope comment at the top of CalendarPane.tsx).
 */
export default function BylineConsole() {
  const [items, setItems] = useState<ContentItem[]>(SEED_ITEMS);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [focusChannel, setFocusChannel] = useState<Channel | null>(null);
  const [draftSeq, setDraftSeq] = useState(1);

  const handleDropOnDay = useCallback((id: string, date: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id && item.stage !== "published"
          ? { ...item, date, stage: "scheduled" }
          : item
      )
    );
  }, []);

  const handleDropOnLane = useCallback((id: string, stage: BacklogStage) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id && item.stage !== "published" ? { ...item, stage, date: null } : item
      )
    );
  }, []);

  const handleAdvance = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.stage === "idea") return { ...item, stage: "writing" };
        if (item.stage === "writing") return { ...item, stage: "review" };
        if (item.stage === "review") {
          return { ...item, stage: "scheduled", date: nextAvailableSlot(prev) };
        }
        return item;
      })
    );
  }, []);

  const handleAddDraft = useCallback(() => {
    const newId = makeDraftId(draftSeq);
    setItems((prev) => [
      ...prev,
      {
        id: newId,
        title: `Untitled draft ${draftSeq}`,
        channel: "blog",
        owner: "Alex Turner",
        stage: "idea",
        date: null,
      },
    ]);
    setDraftSeq((n) => n + 1);
  }, [draftSeq]);

  const kpis = useMemo(() => {
    let scheduledThisWeek = 0;
    let inReview = 0;
    let overdueCount = 0;
    let publishedMtd = 0;
    for (const item of items) {
      if (item.stage === "review") inReview += 1;
      if (item.stage === "published") publishedMtd += 1;
      if (item.stage === "scheduled" && item.date) {
        if (CURRENT_WEEK_DAYS.includes(item.date)) scheduledThisWeek += 1;
        if (item.date < TODAY) overdueCount += 1;
      }
    }
    return { scheduledThisWeek, inReview, overdueCount, publishedMtd };
  }, [items]);

  return (
    <div className="min-h-screen bg-white">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-3 focus-visible:top-3 focus-visible:z-50 focus-visible:rounded-md focus-visible:border focus-visible:border-zinc-300 focus-visible:bg-white focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
      >
        Skip to main content
      </a>

      <header className="border-b border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-lime-500 text-zinc-900">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
            </span>
            <h1
              className="text-lg font-bold text-zinc-900"
              style={{ fontFamily: "var(--font-display-wide)" }}
            >
              Byline
            </h1>
            <span className="hidden rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 sm:inline">
              Marketing Workspace
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDay(TODAY)}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Jump to today
          </button>
        </div>
      </header>

      <main id="main-content" className="flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10">
        <h2 className="sr-only">Pipeline overview</h2>
        <StatStrip
          scheduledThisWeek={kpis.scheduledThisWeek}
          inReview={kpis.inReview}
          overdueCount={kpis.overdueCount}
          publishedMtd={kpis.publishedMtd}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-10">
          <div className="min-w-0 lg:col-span-7">
            <CalendarPane
              items={items}
              onDropOnDay={handleDropOnDay}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              focusChannel={focusChannel}
              onSelectChannel={setFocusChannel}
            />
          </div>
          <div className="min-w-0 lg:col-span-3">
            <BoardRail
              items={items}
              onDropOnLane={handleDropOnLane}
              onAdvance={handleAdvance}
              onAddDraft={handleAddDraft}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
