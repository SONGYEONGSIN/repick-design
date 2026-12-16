"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import type { Answers, MatchSummary } from "./data";
import { TOTAL_LISTINGS } from "./data";
import { ACCENT_FILL, CTA_LINE_WIDTH, DISPLAY_FONT, FOCUS_RING, MUTED_TEXT, ON_ACCENT_FILL_TEXT } from "./tokens";

function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

interface ClosingCTAProps {
  summary: MatchSummary;
  answers: Answers;
  answeredCount: number;
}

function buildShortlistText(summary: MatchSummary, answeredCount: number): string {
  if (answeredCount === 0) {
    return `My repick intake is wide open: all ${TOTAL_LISTINGS} camera bodies still qualify.`;
  }
  if (!summary.topMatch) {
    return `My repick intake, ${answeredCount} answer${answeredCount === 1 ? "" : "s"} in: nothing clears every filter yet.`;
  }
  return `My repick intake, ${answeredCount} answer${answeredCount === 1 ? "" : "s"} in: ${summary.count} of ${TOTAL_LISTINGS} bodies still qualify, top match ${summary.topMatch.name} at ${formatUsd(
    summary.topMatch.price,
  )} (${summary.avgDiscount}% under retail).`;
}

export function ClosingCTA({ summary, answeredCount }: ClosingCTAProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    const text = buildShortlistText(summary, answeredCount);
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
    window.setTimeout(() => setCopyStatus("idle"), 2400);
  }

  const headline =
    answeredCount === 0
      ? `All ${TOTAL_LISTINGS} bodies are still open above`
      : summary.topMatch
        ? `${summary.topMatch.name} is still your top match`
        : `${summary.count} of ${TOTAL_LISTINGS} bodies, after ${answeredCount} answer${answeredCount === 1 ? "" : "s"}`;

  return (
    <section aria-labelledby="closing-heading" className="border-t border-[#1C1C24] px-4 py-24 sm:px-6 sm:py-28 lg:px-10">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-6">
        <h2
          id="closing-heading"
          style={{ fontFamily: DISPLAY_FONT }}
          className="text-[clamp(1.9rem,6.5vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-white lg:text-[clamp(2.6rem,3.4vw,3.6rem)]"
        >
          {headline}
        </h2>

        <p className={`${CTA_LINE_WIDTH} text-[16px] leading-[1.6] text-[#A1A1AA]`}>
          {answeredCount === 0
            ? "Nothing has been ruled out yet, so nothing below is final — scroll up and answer the first question to see it move."
            : `That's live, pulled from the same answers you gave above — average ${summary.avgDiscount ?? 0}% under retail across everything still in range.`}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#catalog"
            className={`${FOCUS_RING} ${ACCENT_FILL} ${ON_ACCENT_FILL_TEXT} rounded-full px-6 py-3 text-[14.5px] font-semibold`}
          >
            Open the full shortlist
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className={`${FOCUS_RING} flex items-center gap-2 rounded-full border border-[#28282F] px-5 py-3 text-[14.5px] font-semibold text-white hover:border-[#645CF0]/60`}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy my shortlist
          </button>
          <span role="status" aria-live="polite" className={`text-[13px] ${MUTED_TEXT}`}>
            {copyStatus === "copied" ? "Copied to your clipboard." : copyStatus === "error" ? "Couldn't copy — try again." : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
