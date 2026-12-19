"use client";

import { BarChart3, Layers, Waves } from "lucide-react";
import { useEffect, useState } from "react";
import ChannelBreakdownTable from "./ChannelBreakdownTable";
import CommandPalette from "./CommandPalette";
import FlowInspector from "./FlowInspector";
import PinnedNodePanel from "./PinnedNodePanel";
import SankeyDiagram, { type HoverTarget } from "./SankeyDiagram";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { allFlowRows, CHANNELS, CLOSED_WON_TOTAL, GRAND_TOTAL, MODEL_OPTIONS, type Model, pct, topChannel, usd, WIN_RATE } from "./data";
import { cx, DISPLAY_FONT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT } from "./tokens";
import { Card, CardHead, Eyebrow, Segmented } from "./ui";

export default function HeadwaterClient() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [model, setModel] = useState<Model>("linear");

  // Two independent sync axes, deliberately kept apart in both state and in which widgets read
  // them — see the comments inside PinnedNodePanel.tsx and FlowInspector.tsx:
  //   - pinnedId:    set only by a click/Enter on a node (or a ⌘K selection). Persists until
  //                  cleared. Read only by PinnedNodePanel and ChannelBreakdownTable's pin button.
  //   - hoverTarget: set only by pointer hover or keyboard focus on a node/ribbon/table-preview.
  //                  Clears on leave/blur. Read only by FlowInspector.
  // Neither handler touches the other's setter, and the two leaf components take differently
  // named, differently shaped props — not one shared `selectedId` threaded through both.
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget | null>(null);

  function togglePin(nodeId: string) {
    setPinnedId((prev) => (prev === nodeId ? null : nodeId));
  }

  // A real export, not a decorative button: builds the exact same rows the "Flow data" table
  // shows for the current model and saves them as a .csv the browser downloads immediately.
  function exportSnapshot() {
    const rows = allFlowRows(model);
    const header = ["layer", "source", "target", "value_usd", "share"];
    const lines = [header.join(",")];
    for (const row of rows) {
      lines.push(
        [row.layer, `"${row.source.replace(/"/g, '""')}"`, `"${row.target.replace(/"/g, '""')}"`, row.value, (row.share * 100).toFixed(1) + "%"].join(","),
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `headwater-attribution-${model}-touch.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const top = topChannel(model);
  const activeModel = MODEL_OPTIONS.find((m) => m.id === model)!;

  return (
    <div className="flex min-h-dvh overflow-x-hidden bg-zinc-50 text-zinc-900">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Skip to main content
      </a>
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} onExport={exportSnapshot} />

        <main id="main-content" className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10 lg:py-7">
          <div className="mx-auto w-full max-w-[1680px]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <Eyebrow>Headwater · Multi-touch attribution</Eyebrow>
                <h1 className={cx("mt-1 text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]", TEXT_PRIMARY)} style={DISPLAY_FONT}>
                  Revenue flow
                </h1>
                <p className={cx("mt-1.5 max-w-xl text-sm font-normal leading-relaxed", TEXT_SECONDARY)}>
                  How {usd(GRAND_TOTAL)} in attributed pipeline moves from channel to campaign to deal stage to revenue tier.
                </p>
              </div>
              <div className="shrink-0">
                <Segmented ariaLabel="Attribution model" value={model} onChange={setModel} options={MODEL_OPTIONS.map((m) => ({ id: m.id, label: m.label }))} />
                <p aria-live="polite" className={cx("mt-1.5 max-w-[220px] text-right text-[11px] font-normal leading-snug", TEXT_SECONDARY)}>
                  {activeModel.hint}
                </p>
              </div>
            </div>

            {/* Hero stats: always-visible text, read as one bar with internal dividers rather than
                a row of separately-bordered identical cards (that composition — sidebar+topbar,
                stat-card band, split dominant pane, trailing table — is this catalog's flagged
                shell; this page's dominant surface is the single full-width diagram below, with no
                side pane next to it). Three of the four figures are fixed facts of the dataset; the
                fourth (top credited channel) is the one that recomputes with the model toggle. */}
            <Card className="mt-5">
              <dl className="flex flex-wrap divide-y divide-zinc-100 sm:divide-y-0 sm:divide-x">
                <div className="w-full py-1 pr-5 sm:w-auto sm:flex-1 sm:py-0">
                  <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Total attributed pipeline</dt>
                  <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_PRIMARY)}>{usd(GRAND_TOTAL)}</dd>
                </div>
                <div className="w-full py-1 pl-0 pr-5 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5">
                  <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Closed-won revenue</dt>
                  <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_PRIMARY)}>{usd(CLOSED_WON_TOTAL)}</dd>
                </div>
                <div className="w-full py-1 pl-0 pr-5 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5">
                  <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Win rate</dt>
                  <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl", TEXT_PRIMARY)}>{pct(WIN_RATE)}</dd>
                </div>
                <div className="w-full py-1 pl-0 sm:w-auto sm:flex-1 sm:py-0 sm:pl-5">
                  <dt className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_SECONDARY_TINT)}>Top credited channel ({activeModel.label.toLowerCase()})</dt>
                  <dd className={cx("mt-1 text-xl font-semibold leading-none tracking-tight sm:text-2xl", TEXT_PRIMARY)}>
                    <span className="block truncate">{CHANNELS[top.id].name}</span>
                    <span className={cx("mt-0.5 block text-xs font-normal normal-case tabular-nums tracking-normal", TEXT_SECONDARY)}>{usd(top.value)} credited</span>
                  </dd>
                </div>
              </dl>
            </Card>

            {/* Dominant visualization — full width, no side pane beside it. */}
            <Card className="mt-5">
              <CardHead
                title="Attribution flow"
                Icon={Waves}
                hint={
                  <>
                    {"Channel "}
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">then</span>
                    {" campaign "}
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">then</span>
                    {" deal stage "}
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">then</span>
                    {" revenue tier. Switching the model above only reshuffles credit on the first hop — campaign, stage and tier totals are fixed facts of the pipeline."}
                  </>
                }
              />
              <div className="mt-4">
                <SankeyDiagram model={model} pinnedId={pinnedId} onPinToggle={togglePin} onHoverChange={setHoverTarget} />
              </div>
            </Card>

            {/* Secondary section: breakdown table + two independently-scoped side cards. This is
                NOT a dominant-viz/side-pane split — the diagram above already stood alone at full
                width; this row is explicitly secondary, placed below it. */}
            <div className="mt-5 grid grid-cols-1 gap-5 2xl:grid-cols-12">
              <div className="min-w-0 2xl:col-span-8">
                <Card>
                  <CardHead
                    title="Channel performance"
                    Icon={BarChart3}
                    hint="Attributed value recomputes with the model toggle above; momentum describes the channel itself, not a single attribution run."
                  />
                  <div className="mt-3 overflow-hidden rounded-xl border" style={{ borderColor: "#e4e4e7" }}>
                    <ChannelBreakdownTable model={model} pinnedId={pinnedId} onPinToggle={togglePin} />
                  </div>
                </Card>
              </div>

              <div className="flex min-w-0 flex-col gap-5 2xl:col-span-4">
                <PinnedNodePanel pinnedId={pinnedId} model={model} onClear={() => setPinnedId(null)} />
                <FlowInspector hoverTarget={hoverTarget} />
              </div>
            </div>

            <p className={cx("mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] font-normal", TEXT_SECONDARY)}>
              <Layers size={11} aria-hidden="true" />
              Demo data for illustration only — deterministic, and reconciles exactly across every hop in the diagram.
            </p>
          </div>
        </main>
      </div>

      {paletteOpen ? (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onSelectNode={(nodeId) => {
            setPinnedId(nodeId);
          }}
        />
      ) : null}
    </div>
  );
}
