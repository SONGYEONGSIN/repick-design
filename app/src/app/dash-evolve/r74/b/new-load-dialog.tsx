"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FOCUS_RING } from "./ui";
import type { Load } from "./data";

const FIELD_CLASS =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-[13px] font-normal text-zinc-900 placeholder:text-zinc-400";

export function NewLoadDialog({
  open,
  onOpenChange,
  nextSequence,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nextSequence: number;
  onCreate: (load: Load) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [shipper, setShipper] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [carrier, setCarrier] = useState("");
  const [rateInput, setRateInput] = useState("1200");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => firstFieldRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function reset() {
    setShipper("");
    setOrigin("");
    setDestination("");
    setCarrier("");
    setRateInput("1200");
    setError("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rate = Number(rateInput);
    if (!shipper.trim() || !origin.trim() || !destination.trim() || !carrier.trim()) {
      setError("Shipper, origin, destination and carrier are all required.");
      return;
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      setError("Rate must be a positive number.");
      return;
    }
    // Deterministic from user input + a running sequence — never Math.random() or Date.now().
    const cost = Math.round(rate * 0.78);
    const id = `PL-${10440 + nextSequence}`;
    onCreate({
      id,
      shipper: shipper.trim(),
      origin: origin.trim(),
      destination: destination.trim(),
      carrier: carrier.trim(),
      mode: "FTL Dry Van",
      status: "Scheduled",
      commodity: "General freight",
      equipment: "53' dry van",
      weightLb: 20000,
      miles: 300,
      rate,
      cost,
      pickupLabel: "TBD",
      pickupSortKey: 99999999,
      etaLabel: "TBD",
      etaSortKey: 99999999,
      dispatcher: "jn",
      notes: "Created from the New Load dialog.",
    });
    reset();
    onOpenChange(false);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onOpenChange(false)}
      onCancel={() => onOpenChange(false)}
      className="m-0 w-[min(480px,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 shadow-xl backdrop:bg-zinc-900/30"
      style={{ position: "fixed", top: "10vh", left: "50%", transform: "translateX(-50%)" }}
      aria-labelledby="new-load-title"
    >
      <form onSubmit={handleSubmit}>
        <div className="border-b border-zinc-200 px-5 py-4">
          <h2 id="new-load-title" className="text-[15px] font-semibold text-zinc-900">
            New load
          </h2>
          <p className="mt-0.5 text-[12px] font-normal text-zinc-500">
            Adds a Scheduled row to the load board immediately.
          </p>
        </div>
        <div className="flex flex-col gap-3 px-5 py-4">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-zinc-700">Shipper</span>
            <input
              ref={firstFieldRef}
              value={shipper}
              onChange={(e) => setShipper(e.target.value)}
              placeholder="e.g. Meridian Foods Co."
              className={`${FIELD_CLASS} ${FOCUS_RING}`}
            />
          </label>
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-[12px] font-medium text-zinc-700">Origin</span>
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Dallas, TX"
                className={`${FIELD_CLASS} ${FOCUS_RING}`}
              />
            </label>
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-[12px] font-medium text-zinc-700">Destination</span>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Charlotte, NC"
                className={`${FIELD_CLASS} ${FOCUS_RING}`}
              />
            </label>
          </div>
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-[12px] font-medium text-zinc-700">Carrier</span>
              <input
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                placeholder="Red Hawk Transport"
                className={`${FIELD_CLASS} ${FOCUS_RING}`}
              />
            </label>
            <label className="flex w-32 flex-col gap-1">
              <span className="text-[12px] font-medium text-zinc-700">Rate (USD)</span>
              <input
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                inputMode="numeric"
                className={`${FIELD_CLASS} ${FOCUS_RING} tabular-nums`}
              />
            </label>
          </div>
          {error && <p className="text-[12px] font-medium text-red-700">{error}</p>}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-zinc-200 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
            className={`rounded-lg px-3 py-2 text-[13px] font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`rounded-lg bg-emerald-700 px-3 py-2 text-[13px] font-medium text-white hover:bg-emerald-800 ${FOCUS_RING}`}
          >
            Create load
          </button>
        </div>
      </form>
    </dialog>
  );
}
