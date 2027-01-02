"use client";

import { Check, X } from "lucide-react";
import { COLOR } from "./theme";
import { TOGGLE_IDS, TOGGLES, TRACKED_DAYS, formatUSD, type DerivedDay, type DerivedHeatmap } from "./data";

const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
// Decorative calendar framing only: day 1 is drawn starting 2 columns in and the board is padded
// to a full 5-row x 7-col rectangle, same as a real calendar page. These leading/trailing cells
// carry no data and no visible text, so they raise no contrast question of their own.
const LEADING_BLANKS = 2;
const TRAILING_BLANKS = 7 - ((LEADING_BLANKS + TRACKED_DAYS) % 7 || 7);

function DayCell({
  record,
  selected,
  onSelect,
}: {
  record: DerivedDay;
  selected: boolean;
  onSelect: (day: number) => void;
}) {
  const requirement = record.activeCount === 1 ? "criterion" : "criteria";
  const name = `Day ${record.day}: ${formatUSD(record.price)}. ${record.metCount} of ${record.activeCount} required ${requirement} met. ${
    record.pass ? "Qualifies under your current filters." : "Does not qualify under your current filters."
  }`;
  return (
    <button
      type="button"
      onClick={() => onSelect(record.day)}
      aria-pressed={selected}
      className="relative flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        backgroundColor: record.pass ? COLOR.accentSoft : COLOR.failSurface,
        border: selected ? `1.5px solid ${COLOR.accentBright}` : `1px solid ${COLOR.border}`,
        outlineColor: COLOR.accentBright,
      }}
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="flex flex-col items-center gap-0.5">
        {record.pass ? (
          <Check size={13} style={{ color: COLOR.accentBright }} strokeWidth={3} />
        ) : (
          <X size={13} style={{ color: COLOR.muted }} strokeWidth={3} />
        )}
        <span className="text-[9px] font-semibold leading-none tabular-nums" style={{ color: COLOR.muted }}>
          {record.day}
        </span>
      </span>
    </button>
  );
}

/**
 * The hero's output surface: a 30-cell calendar-style heatmap, padded to a full grid with
 * aria-hidden blank cells. Each real cell is a `button` (so it's keyboard-reachable and
 * selectable, not just a coloured div) whose fill + icon are a deterministic function of
 * `derived.days[i].pass` — never a hardcoded look. Selecting a cell drives the `dl` detail
 * readout below, which pairs every criterion with an icon AND a Pass/Fail word so colour is
 * never the sole signal.
 */
export function PriceHeatmap({
  derived,
  selectedDay,
  onSelectDay,
}: {
  derived: DerivedHeatmap;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}) {
  const selected = derived.days.find((d) => d.day === selectedDay) ?? derived.days[0];

  return (
    <div>
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="30-day price and condition calendar, select a day for detail">
        {WEEKDAY_LETTERS.map((letter, i) => (
          <p
            key={i}
            aria-hidden="true"
            className="pb-0.5 text-center text-[9px] font-semibold tabular-nums"
            style={{ color: COLOR.muted, letterSpacing: "0.12em" }}
          >
            {letter}
          </p>
        ))}
        {Array.from({ length: LEADING_BLANKS }).map((_, i) => (
          <div key={`lead-${i}`} aria-hidden="true" className="aspect-square rounded-md" style={{ border: `1px solid ${COLOR.border}`, opacity: 0.35 }} />
        ))}
        {derived.days.map((record) => (
          <DayCell key={record.day} record={record} selected={record.day === selectedDay} onSelect={onSelectDay} />
        ))}
        {Array.from({ length: TRAILING_BLANKS }).map((_, i) => (
          <div key={`trail-${i}`} aria-hidden="true" className="aspect-square rounded-md" style={{ border: `1px solid ${COLOR.border}`, opacity: 0.35 }} />
        ))}
      </div>

      <div className="mt-3 rounded-lg p-3" style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}>
        <p className="text-[10px] font-semibold tabular-nums" style={{ color: COLOR.muted, letterSpacing: "0.16em" }}>
          DAY {selected.day} · {formatUSD(selected.price)}
        </p>
        <dl className="mt-2 flex flex-col gap-1.5">
          {TOGGLE_IDS.map((id) => {
            const def = TOGGLES[id];
            const met = id === "verified" ? selected.verified : id === "packaging" ? selected.packaging : selected.wearFree;
            const Icon = def.icon;
            return (
              <div key={id} className="flex min-w-0 items-center justify-between gap-2">
                <dt className="flex min-w-0 items-center gap-1.5">
                  <Icon aria-hidden="true" size={13} className="shrink-0" style={{ color: COLOR.muted }} />
                  <span className="min-w-0 truncate text-[11px]" style={{ color: COLOR.fgSoft }}>
                    {def.label}
                  </span>
                </dt>
                <dd className="flex shrink-0 items-center gap-1 text-[11px] font-semibold" style={{ color: met ? COLOR.accentBright : COLOR.muted }}>
                  {met ? <Check aria-hidden="true" size={12} /> : <X aria-hidden="true" size={12} />}
                  {met ? "Pass" : "Fail"}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
