"use client";

import { useId, type CSSProperties } from "react";
import { BID_EVENTS, eventSentence, formatUSD, type BidEvent } from "./data";
import { ACCENT_BASE, ACCENT_TINT, CAPTION, STAT_LABEL } from "./ui";

type AuctionScrubProps = {
  value: number;
  event: BidEvent;
  onChange: (next: number) => void;
  variant: "compact" | "full";
  /** Shared id so a page section's live region can point at this one control if needed. */
  describedById?: string;
};

/**
 * The page's one real manipulation, rendered twice (a compact readout in the Hero, a fuller one
 * in the Value section) but always driven by the same lifted index state -- dragging either
 * control moves both. It is a single native `<input type="range">` over the five integer
 * indices of BID_EVENTS, so it is keyboard-operable (arrow keys step one event at a time) with no
 * extra handling, and `step="1"` means the value never lands between two recorded events: this is
 * a continuous drag/click/keyboard input whose OUTPUT snaps between fixed, pre-recorded rows, not
 * a smooth numeric interpolation.
 *
 * `aria-valuetext` names the full current event in words for a screen reader on every change, and
 * the visible price/bidder/status readout above the track is a sighted-only echo of exactly that
 * sentence -- never the other way around.
 */
export function AuctionScrub({ value, event, onChange, variant, describedById }: AuctionScrubProps) {
  const inputId = useId();
  const max = BID_EVENTS.length - 1;
  const pct = (value / max) * 100;
  const sentence = eventSentence(event);
  const compact = variant === "compact";

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className={compact ? STAT_LABEL : CAPTION} style={{ color: "#A1A1AA" }}>
          {compact ? "Replay this auction" : "Drag to replay the full auction, bid by bid"}
        </label>
      </div>

      <div className={compact ? "mt-3" : "mt-4"}>
        <input
          id={inputId}
          type="range"
          min={0}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Auction replay scrub"
          aria-valuetext={sentence}
          aria-describedby={describedById}
          className={compact ? "auction-scrub auction-scrub--compact" : "auction-scrub auction-scrub--full"}
          style={{ "--scrub-pct": `${pct}%` } as CSSProperties}
        />
      </div>

      {!compact && (
        <div className="mt-2.5 flex justify-between">
          {BID_EVENTS.map((e) => (
            <span
              key={e.index}
              className="text-[11px] font-normal tracking-[0.02em]"
              style={{ color: e.index === value ? ACCENT_TINT : "#A1A1AA" }}
            >
              {e.status}
            </span>
          ))}
        </div>
      )}

      <style>{`
        .auction-scrub {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          border-radius: 999px;
          background: linear-gradient(
            to right,
            ${ACCENT_BASE} 0%,
            ${ACCENT_BASE} var(--scrub-pct),
            #27272F var(--scrub-pct),
            #27272F 100%
          );
          outline-offset: 6px;
        }
        .auction-scrub--compact { height: 5px; }
        .auction-scrub--full { height: 6px; }
        .auction-scrub:focus-visible {
          outline: 2px solid ${ACCENT_TINT};
          outline-offset: 6px;
        }
        .auction-scrub::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 999px;
          background: #ffffff;
          border: 3px solid ${ACCENT_BASE};
          cursor: pointer;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
        }
        .auction-scrub::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 999px;
          background: #ffffff;
          border: 3px solid ${ACCENT_BASE};
          cursor: pointer;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
        }
        .auction-scrub::-moz-range-track { background: transparent; }
        @media (prefers-reduced-motion: no-preference) {
          .auction-scrub::-webkit-slider-thumb { transition: transform 150ms ease; }
          .auction-scrub:active::-webkit-slider-thumb { transform: scale(1.1); }
        }
      `}</style>

      <div className={`mt-3 flex items-baseline gap-x-3 gap-y-1 flex-wrap tabular-nums`}>
        <span
          className={compact ? "text-[22px] font-extrabold" : "text-[32px] font-extrabold"}
          style={{ color: "#F4F4F5", fontFamily: "var(--font-display-mono)" }}
        >
          {formatUSD(event.price)}
        </span>
        <span className="text-[13px] font-semibold text-zinc-300">
          {event.bidders} bidder{event.bidders === 1 ? "" : "s"}
        </span>
        <span className="text-[13px] font-normal text-zinc-400">· {event.time}</span>
      </div>
      <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.12em]" style={{ color: ACCENT_TINT }}>
        {event.status}
      </p>
    </div>
  );
}
