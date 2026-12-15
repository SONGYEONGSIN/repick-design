// Flex-wrap, not a fixed-column grid: every item carries its own min-w-0 so a narrow 390px
// column lets labels wrap onto a second line instead of forcing width. This is the piece the
// dropped round fixed last time — kept here, but the real mobile fix lives one level up, in the
// Hero panel's own grid-cols-1 (see Hero.tsx).
export default function RadarLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <span className="inline-flex min-w-0 items-center gap-1.5 text-zinc-300">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#10b981]" />
        <span className="min-w-0 truncate">Your unit</span>
      </span>
      <span className="inline-flex min-w-0 items-center gap-1.5 text-zinc-400">
        <span
          aria-hidden
          className="h-2 w-2 shrink-0 rounded-full border border-dashed border-zinc-400"
        />
        <span className="min-w-0 truncate">Batch average</span>
      </span>
    </div>
  );
}
