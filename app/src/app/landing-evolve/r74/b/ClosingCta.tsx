"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { Reveal } from "./Reveal";

export function ClosingCta({
  threshold,
  qualifying,
  total,
}: {
  threshold: number;
  qualifying: number;
  total: number;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `My Floorline floor is set to ${threshold} — ${qualifying} of ${total} sellers clear it right now.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be blocked (sandboxed preview, permissions) — fail quietly,
      // the button simply stays in its default state.
    }
  };

  return (
    <section id="closing-cta" className="border-t border-zinc-800 bg-[#0E0E12]">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <Reveal>
          <p className="text-[11px] font-semibold text-amber-400" style={{ letterSpacing: "0.28em" }}>
            LIVE FLOOR
          </p>
          <h2
            className="mt-4 max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-4xl"
          >
            Your floor, carried to the bottom of the page.
          </h2>
          <p className="mt-5 max-w-[30rem] text-base font-normal leading-[1.6] text-zinc-400">
            At a minimum trust score of <span className="font-semibold text-white">{threshold}</span>,{" "}
            <span className="font-semibold text-white">
              {qualifying} of {total}
            </span>{" "}
            sellers in this network clear it right now — the same count the dial computed above,
            not a separate figure.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#top"
              className="group inline-flex items-center gap-2 rounded-full bg-amber-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBBF24]"
            >
              Start setting your floor
              <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBBF24]"
              aria-live="polite"
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copied" : "Copy your floor"}
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
