"use client";

import { useId, useState, type DragEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ChevronDown,
  UploadCloud,
} from "lucide-react";
import { CATEGORY_LABEL, SAMPLE_ITEMS, payout, totalDeduction, type SampleItem } from "./data";
import { FOCUS_RING } from "./tokens";

function photoUrl(photoId: string, w: number) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${w}&q=80`;
}

export function Hero({
  selected,
  onSelect,
}: {
  selected: SampleItem;
  onSelect: (id: string) => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [openRow, setOpenRow] = useState<number | null>(0);
  const reduceMotion = useReducedMotion();
  const resultId = useId();
  const deducted = totalDeduction(selected);
  const finalPayout = payout(selected);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const id = e.dataTransfer.getData("text/plain");
    if (SAMPLE_ITEMS.some((it) => it.id === id)) onSelect(id);
  }

  return (
    <section
      id="drop-zone"
      className="relative px-6 pt-28 pb-24 sm:px-10 lg:px-16 lg:pt-36 lg:pb-32"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: headline */}
        <div className="min-w-0 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A78BFA]"
            >
              01
            </span>
            <p className="text-xs font-semibold tracking-[0.28em] text-[#A78BFA] uppercase">
              The first look
            </p>
          </div>

          <h1 className="mt-5 font-[family-name:var(--font-display-grotesk)] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-white">
            Your photo already told us the price.
          </h1>

          <p className="mt-6 max-w-[34rem] text-lg leading-[1.6] font-normal text-[#D4D4D8]">
            Pick one of the five sample items in the frame, or drag it in yourself.
            The grade, the deduction list, and the payout below all rebuild from
            that exact photo — the same pipeline runs on every listing on repick.
          </p>

          <a
            href="#drop-zone-frame"
            className={`mt-9 inline-flex items-center gap-2 rounded-[4px] bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#A78BFA] motion-reduce:transition-none ${FOCUS_RING}`}
          >
            Try the teardown
            <ArrowDown className="size-4" aria-hidden />
          </a>

          <p className="mt-4 text-sm text-[#A1A1AA]">
            No account needed — this is the same scoring a real intake photo gets.
          </p>
        </div>

        {/* Right: device */}
        <div className="min-w-0 lg:col-span-7">
          <div
            id="drop-zone-frame"
            className="rounded-[8px] border border-white/10 bg-[#16161C] p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                Sample teardown
              </p>
              <p className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A1A1AA]">
                {selected.id === SAMPLE_ITEMS[0].id ? "default sample" : "your pick"}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              {/* Photo + dropzone */}
              <div className="min-w-0">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  className={`relative aspect-[4/5] w-full overflow-hidden rounded-[6px] border-2 border-dashed bg-[#0B0B0F] transition-colors motion-reduce:transition-none ${
                    isDragOver ? "border-[#8B5CF6] bg-[#1C1424]" : "border-white/15"
                  }`}
                >
                  {/* `initial={false}` on AnimatePresence means the very first paint — the one a
                      no-JS or pre-hydration view sees — renders at the final, fully visible state
                      directly. Only a later swap (which only JS can trigger) plays the fade. */}
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={`photo-${selected.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={photoUrl(selected.photoId, 700)}
                        alt={selected.alt}
                        fill
                        sizes="(min-width: 640px) 40vw, 90vw"
                        priority
                        className="object-cover"
                      />
                    </motion.div>

                    {!reduceMotion && (
                      <motion.div
                        key={`scan-${selected.id}`}
                        initial={{ y: "-110%", opacity: 0 }}
                        animate={{ y: "110%", opacity: [0, 0.9, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 h-10"
                      >
                        <div className="h-full w-full border-y border-[#A78BFA]/70" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <p className="mt-3 flex items-start gap-2 text-sm text-[#A1A1AA]">
                  <UploadCloud
                    className={`mt-0.5 size-4 shrink-0 ${isDragOver ? "text-[#8B5CF6]" : "text-[#A78BFA]"}`}
                    aria-hidden
                  />
                  <span>
                    {isDragOver ? (
                      <span className="font-semibold text-white">Release to drop this photo in.</span>
                    ) : (
                      "Drag any sample onto the frame above, or choose one below — this demo picks from five fixed photos instead of a real upload."
                    )}
                  </span>
                </p>

                <ul className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Sample photos">
                  {SAMPLE_ITEMS.map((item) => {
                    const isSelected = item.id === selected.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", item.id);
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => {
                            onSelect(item.id);
                            setOpenRow(0);
                          }}
                          aria-pressed={isSelected}
                          aria-label={`Use sample photo: ${item.name}, ${item.kind}`}
                          className={`relative block size-14 shrink-0 overflow-hidden rounded-[4px] border-2 bg-[#0B0B0F] transition-colors motion-reduce:transition-none sm:size-16 ${FOCUS_RING} ${
                            isSelected ? "border-[#8B5CF6]" : "border-white/15 hover:border-white/35"
                          }`}
                        >
                          <Image
                            src={photoUrl(item.photoId, 120)}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Result panel */}
              <div className="min-w-0" aria-live="polite" aria-atomic="true">
                <p className="text-sm font-semibold text-white">{selected.name}</p>
                <p className="text-sm text-[#A1A1AA]">{selected.kind}</p>

                <div className="mt-4 flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-[4px] bg-[#8B5CF6] text-lg font-extrabold text-black">
                    {selected.grade}
                  </span>
                  <span className="text-sm text-[#D4D4D8]">{selected.gradeNote}</span>
                </div>

                <ul className="mt-5 divide-y divide-white/10 border-t border-white/10">
                  {selected.deductions.map((d, i) => {
                    const open = openRow === i;
                    const rowId = `${resultId}-row-${i}`;
                    return (
                      <li key={d.label}>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-controls={rowId}
                          onClick={() => setOpenRow(open ? null : i)}
                          className={`flex w-full items-center justify-between gap-3 py-2.5 text-left ${FOCUS_RING}`}
                        >
                          <span className="flex min-w-0 flex-1 items-center gap-2">
                            <AlertTriangle className="size-4 shrink-0 text-[#A78BFA]" aria-hidden />
                            <span className="text-sm text-white">{d.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            <span className="tabular-nums text-sm font-semibold text-[#A78BFA]">
                              −${d.amount}
                            </span>
                            <ChevronDown
                              className={`size-4 text-[#A1A1AA] transition-transform motion-reduce:transition-none ${
                                open ? "rotate-180" : ""
                              }`}
                              aria-hidden
                            />
                          </span>
                        </button>
                        {open && (
                          <p id={rowId} className="pb-3 pl-6 text-sm leading-[1.6] text-[#A1A1AA]">
                            <span className="text-[#D4D4D8]">{CATEGORY_LABEL[d.category]}.</span>{" "}
                            {d.detail}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                  <div>
                    <p className="text-xs tracking-[0.16em] text-[#A1A1AA] uppercase">
                      Before: <span className="tabular-nums line-through">${selected.baseEstimate}</span>
                      {" · "}
                      <span className="tabular-nums text-[#A78BFA]">−${deducted}</span>
                    </p>
                    <p className="mt-1 text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">
                      Estimated payout
                    </p>
                  </div>
                  <p className="tabular-nums text-4xl font-extrabold text-white">${finalPayout}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
