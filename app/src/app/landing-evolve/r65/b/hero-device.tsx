"use client";

import { Search, ShieldCheck, Shield, Package, Truck, Home as HomeIcon } from "lucide-react";
import type { TimelineResult, StageKey } from "./lib/timeline";
import { urgencyTier } from "./lib/timeline";

const STAGE_ICONS: Record<StageKey, typeof Search> = {
  inspect: Search,
  protect: ShieldCheck,
  pack: Package,
  ship: Truck,
  deliver: HomeIcon,
};

interface HeroDeviceProps {
  urgency: number;
  insured: boolean;
  onUrgencyChange: (value: number) => void;
  onInsuredChange: (value: boolean) => void;
  timeline: TimelineResult;
}

export function HeroDevice({
  urgency,
  insured,
  onUrgencyChange,
  onInsuredChange,
  timeline,
}: HeroDeviceProps) {
  const tier = urgencyTier(urgency);

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-5">
      <p
        className="text-[10px] font-semibold text-[#6690ff]"
        style={{ letterSpacing: "0.28em" }}
      >
        LIVE DISPATCH PLAN
      </p>

      {/* Urgency slider */}
      <div className="mt-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="urgency-slider" className="text-sm font-normal text-zinc-200">
            How fast do you need it
          </label>
          <span
            className="shrink-0 text-xs font-semibold tabular-nums text-[#6690ff]"
            style={{ letterSpacing: "0.12em" }}
          >
            {tier.toUpperCase()}
          </span>
        </div>
        <input
          id="urgency-slider"
          type="range"
          min={0}
          max={100}
          step={1}
          value={urgency}
          onChange={(e) => onUrgencyChange(Number(e.target.value))}
          aria-valuetext={`${tier}. Arrives ${timeline.arrivalDate}, ${timeline.arrivalRelative}. Dispatch fee ${timeline.rushFee} dollars.`}
          className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#3366ff] focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
        />
        <div
          className="mt-1 flex justify-between text-[10px] font-normal text-zinc-400"
          style={{ letterSpacing: "0.16em" }}
        >
          <span>STANDARD</span>
          <span>RUSH</span>
        </div>
      </div>

      {/* Insured toggle */}
      <button
        type="button"
        role="switch"
        aria-checked={insured}
        onClick={() => onInsuredChange(!insured)}
        className="mt-2.5 flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-left focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
      >
        <span className="flex items-center gap-2 text-sm font-normal text-zinc-200">
          {insured ? (
            <ShieldCheck className="h-4 w-4 text-[#6690ff]" aria-hidden="true" />
          ) : (
            <Shield className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          )}
          Insured shipping
        </span>
        <span className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tabular-nums text-zinc-400">
            {insured ? "ON · +$9" : "OFF"}
          </span>
          <span
            className={`relative h-5 w-9 shrink-0 rounded-full transition-none ${
              insured ? "bg-[#3366ff]" : "bg-white/15"
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white ${
                insured ? "left-[18px]" : "left-0.5"
              }`}
            />
          </span>
        </span>
      </button>

      {/* Stage timeline */}
      <ol
        aria-label="Fulfillment stages, in order, scaled by duration"
        className="mt-3 flex items-stretch gap-1"
      >
        {timeline.stages.map((stage) => {
          const Icon = STAGE_ICONS[stage.key];
          return (
            <li
              key={stage.key}
              style={{ flexGrow: stage.hours, flexBasis: 0 }}
              className="flex min-w-0 flex-col items-center gap-0.5"
            >
              <Icon className="h-3 w-3 text-[#6690ff]" aria-hidden="true" />
              <span className="h-1.5 w-full rounded-full bg-[#3366ff]/70" />
              <span className="truncate text-[9px] font-normal leading-none text-zinc-400 sm:text-[10px]">
                <span className="hidden sm:inline">{stage.label} · </span>
                <span className="tabular-nums">{stage.hours}h</span>
              </span>
            </li>
          );
        })}
      </ol>

      {/* Live readout */}
      <div
        aria-live="polite"
        className="mt-2.5 flex items-end justify-between gap-3 border-t border-white/10 pt-2.5"
      >
        <div>
          <p className="text-[10px] font-normal text-zinc-400" style={{ letterSpacing: "0.16em" }}>
            ARRIVES
          </p>
          <p className="text-sm font-semibold tabular-nums text-zinc-50 sm:text-lg">
            {timeline.arrivalDate}{" "}
            <span className="text-xs font-normal text-zinc-400">({timeline.arrivalRelative})</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-normal text-zinc-400" style={{ letterSpacing: "0.16em" }}>
            TOTAL
          </p>
          <p className="text-sm font-semibold tabular-nums text-zinc-50 sm:text-lg">
            ${timeline.price}
          </p>
        </div>
      </div>
    </div>
  );
}
