"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { BID_STEP, MAX_BID, MIN_BID, clampBid, formatCurrency } from "./data";
import { FOCUS_RING } from "./tokens";

/**
 * The only control on the page: a discrete, fixed-increment stepper (plus a plain numeric field
 * for direct entry). There is no drag surface and no continuous range — every change moves the
 * bid by exactly one `BID_STEP` or jumps straight to a typed value, then that single number is
 * what the probability bar and the tier ladder both read.
 */
export function BidStepper({
  bid,
  onChange,
}: {
  bid: number;
  onChange: (next: number) => void;
}) {
  const [draft, setDraft] = useState(String(bid));
  const inputId = useId();

  function commitDraft() {
    const parsed = Number(draft.replace(/[^0-9.-]/g, ""));
    if (Number.isFinite(parsed) && draft.trim() !== "") {
      const next = clampBid(parsed);
      onChange(next);
      setDraft(String(next));
    } else {
      setDraft(String(bid));
    }
  }

  function step(delta: number) {
    const next = clampBid(bid + delta);
    onChange(next);
    setDraft(String(next));
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400"
      >
        Your standby bid
      </label>
      <div className="mt-2 flex items-stretch gap-2">
        <button
          type="button"
          onClick={() => step(-BID_STEP)}
          disabled={bid <= MIN_BID}
          aria-label={`Lower bid by $${BID_STEP}`}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-200 transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-900 disabled:opacity-40 disabled:hover:border-zinc-700 disabled:hover:bg-transparent ${FOCUS_RING}`}
        >
          <Minus aria-hidden className="h-5 w-5" />
        </button>

        <div className="flex flex-1 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 px-2 transition-colors duration-150 focus-within:border-[#FF4D83]">
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            value={draft === String(bid) ? formatCurrency(bid) : draft}
            onFocus={() => setDraft(String(bid))}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitDraft();
                e.currentTarget.blur();
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                step(BID_STEP);
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                step(-BID_STEP);
              }
            }}
            className="w-full rounded bg-transparent text-center text-2xl font-extrabold tabular-nums text-white focus-visible:shadow-[0_0_0_2px_#FF4D83]"
          />
        </div>

        <button
          type="button"
          onClick={() => step(BID_STEP)}
          disabled={bid >= MAX_BID}
          aria-label={`Raise bid by $${BID_STEP}`}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-200 transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-900 disabled:opacity-40 disabled:hover:border-zinc-700 disabled:hover:bg-transparent ${FOCUS_RING}`}
        >
          <Plus aria-hidden className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-2 text-[11px] text-zinc-400">
        Moves in flat ${BID_STEP} steps · range {formatCurrency(MIN_BID)}–{formatCurrency(MAX_BID)}
      </p>
    </div>
  );
}
