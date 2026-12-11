"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { CHECKS, receiptFor, requiredTotal, type CheckId } from "./data";

interface HeroProps {
  required: CheckId[];
  onToggle: (id: CheckId) => void;
}

/**
 * Hero renders the headline, the verification-receipt device (toggleable checklist + running
 * total) AND the ranked pool of five jackets in one grid — the product and its proof never
 * leave the hero's own component. Every pass/fail badge below is `meetsBar()` recomputed on
 * this render from the checklist state; nothing is a separate hardcoded figure.
 */
export function Hero({ required, onToggle }: HeroProps) {
  const total = requiredTotal(required);
  const receipts = [...receiptFor(required)].sort(
    (a, b) => b.coverage - a.coverage || a.jacket.price - b.jacket.price,
  );
  const top = receipts[0];

  return (
    <section className="relative overflow-hidden bg-white px-4 pt-7 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-10 lg:pt-14">
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-5 flex items-center justify-between sm:mb-7">
          <span className="text-[15px] font-bold tracking-[-0.02em] text-zinc-900">repick</span>
          <a
            href="#closing-cta"
            className="hidden rounded-full border border-zinc-300 px-3.5 py-1.5 text-[13px] font-medium text-zinc-700 hover:border-cyan-700 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 sm:inline-flex"
          >
            See who clears the bar
          </a>
        </div>

        <div className="grid gap-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-cyan-700">
              Set your own bar
            </p>
            <h1
              style={{ fontFamily: "var(--font-display-mono)" }}
              className="mt-2.5 text-[clamp(2.1rem,7.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.02em] text-zinc-900"
            >
              Require the checks that matter. See who actually clears them.
            </h1>
            <p className="mt-3.5 max-w-[30rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
              Every repick seller&rsquo;s verification record is on file.
              Tick the checks you require below and the receipt — and every
              listing&rsquo;s pass/fail badge — recomputes live.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#closing-cta"
                className="inline-flex items-center gap-1.5 rounded-full bg-cyan-700 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              >
                Open the top listing
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <p aria-live="polite" className="text-[12px] font-medium text-zinc-600">
                Right now:{" "}
                <span className="text-zinc-900">{top.jacket.name}</span> covers{" "}
                <span className="font-mono tabular-nums text-zinc-900">{top.coverage}%</span> of
                your bar
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                  Checks you require
                </legend>

                <ul className="flex flex-col gap-1.5" aria-label="Required verification checks">
                  {CHECKS.map((c) => {
                    const checked = required.includes(c.id);
                    return (
                      <li key={c.id}>
                        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-zinc-300 bg-white px-3 py-2">
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggle(c.id)}
                              className="size-4 rounded border-zinc-300 text-cyan-700 accent-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                            />
                            <span className="text-[13.5px] font-medium text-zinc-800">
                              {c.label}
                            </span>
                          </span>
                          <span className="font-mono text-[13px] font-normal tabular-nums text-zinc-500">
                            {c.weight} pts
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-300 pt-3">
                  <span className="text-[13px] font-medium text-zinc-700">Required bar</span>
                  <span className="font-mono text-[18px] font-bold tabular-nums text-zinc-900">
                    {total} / 100
                  </span>
                </div>
              </fieldset>

              <ol className="mt-5 flex flex-col gap-1.5 border-t border-zinc-200 pt-4">
                {receipts.map((r) => (
                  <li
                    key={r.jacket.id}
                    className={
                      "flex items-center gap-3 rounded-lg px-2.5 py-2 " +
                      (r.passes ? "bg-cyan-50 ring-1 ring-cyan-700" : "bg-white")
                    }
                  >
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zinc-800">
                      {r.jacket.name}
                    </span>
                    <span className="font-mono text-[12.5px] font-normal tabular-nums text-zinc-500">
                      {r.coverage}%
                    </span>
                    <span
                      className={
                        "flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold " +
                        (r.passes
                          ? "bg-cyan-700 text-white"
                          : "bg-zinc-200 text-zinc-600")
                      }
                    >
                      {r.passes ? (
                        <Check aria-hidden="true" className="size-3" />
                      ) : (
                        <X aria-hidden="true" className="size-3" />
                      )}
                      {r.passes ? "Meets bar" : "Below bar"}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
