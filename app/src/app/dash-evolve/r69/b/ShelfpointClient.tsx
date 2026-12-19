"use client";

import { useCallback, useEffect, useState } from "react";
import { SKU_BY_ID } from "./data";
import AppShell from "./AppShell";
import CommandPalette from "./CommandPalette";
import KpiStrip from "./KpiStrip";
import SkuQueue from "./SkuQueue";
import SkuDetail from "./SkuDetail";

type NavKey = "overview" | "replenishment" | "vendors" | "reports" | "settings";

export default function ShelfpointClient() {
  const [activeNav, setActiveNav] = useState<NavKey>("overview");
  const [paletteOpen, setPaletteOpen] = useState(false);

  /**
   * The pin — the one persistent selection axis for this whole route. It starts as `null` on
   * purpose: no SKU defaults into view, so the detail pane's empty state is a real first thing a
   * person sees, not a silently-chosen default. Setting it is the ONLY thing `SkuQueue` and
   * `CommandPalette` are allowed to do to this pane; everything else (chart hover, table-row
   * hover) is handled by local state inside those widgets and never touches this.
   */
  const [pinnedSkuId, setPinnedSkuId] = useState<string | null>(null);

  const pin = useCallback((id: string) => {
    setPinnedSkuId(id);
    setActiveNav("overview");
    setPaletteOpen(false);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const pinnedSku = pinnedSkuId ? SKU_BY_ID.get(pinnedSkuId) ?? null : null;

  return (
    <>
      <AppShell activeNav={activeNav} onNavChange={setActiveNav} onOpenSearch={() => setPaletteOpen(true)}>
        <div className="mx-auto flex w-full max-w-[1800px] min-w-0 flex-col gap-4 p-4 sm:gap-6 sm:p-6">
          <div>
            <h1 className="text-xl font-semibold text-zinc-50">Inventory overview</h1>
            <p className="mt-1 text-sm font-normal text-zinc-400">
              Stock position across every warehouse for Birchwood Outdoor Co. Pin a SKU to inspect it in full.
            </p>
          </div>

          <KpiStrip />

          <div className="grid grid-cols-12 gap-4 sm:gap-6">
            <div className="col-span-12 min-w-0 lg:col-span-4">
              <SkuQueue pinnedSkuId={pinnedSkuId} onPin={pin} />
            </div>
            <div className="col-span-12 min-w-0 lg:col-span-8">
              <SkuDetail sku={pinnedSku} onPin={pin} />
            </div>
          </div>
        </div>
      </AppShell>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onSelect={pin} />}
    </>
  );
}
