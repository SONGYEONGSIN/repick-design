"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import AppShell from "./AppShell";
import CommandPalette from "./CommandPalette";
import QueueRail from "./QueueRail";
import DetailPane from "./DetailPane";
import { FOCUS_RING } from "./focus";

// Default selection is the queue's most-severe report (highest risk score), so the detail pane
// never renders empty on first paint.
const DEFAULT_SELECTED_ID = "R-0514";

export default function ProbityClient() {
  const [selectedId, setSelectedId] = useState(DEFAULT_SELECTED_ID);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");

  const openPalette = useCallback(() => setPaletteOpen(true), []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSelect(id: string) {
    setSelectedId(id);
    setMobileView("detail");
  }

  return (
    <AppShell onOpenSearch={openPalette}>
      <div className="flex h-full min-w-0">
        <aside className={`${mobileView === "list" ? "flex" : "hidden"} h-full w-full min-w-0 shrink-0 flex-col border-r border-white/10 lg:flex lg:w-[380px]`}>
          <QueueRail selectedId={selectedId} onSelect={handleSelect} />
        </aside>
        <section className={`${mobileView === "detail" ? "flex" : "hidden"} h-full min-w-0 flex-1 flex-col lg:flex`}>
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={`m-3 flex h-9 shrink-0 items-center gap-1.5 self-start rounded-md border border-white/10 bg-white/5 px-3 text-sm font-medium text-zinc-200 hover:bg-white/10 lg:hidden ${FOCUS_RING}`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to queue
          </button>
          <DetailPane selectedId={selectedId} />
        </section>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onSelect={handleSelect} />}
    </AppShell>
  );
}
