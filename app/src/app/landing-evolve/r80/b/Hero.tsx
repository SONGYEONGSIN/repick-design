"use client";

import Image from "next/image";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { ChatWidget } from "./ChatWidget";
import {
  labelOf,
  runningEstimate,
  stepOf,
  URGENCY_CHIPS,
  type ChatState,
  type ConditionId,
  type IssueId,
  type UrgencyId,
} from "./data";
import { ACCENT_PANEL, DISPLAY_FONT } from "./tokens";

const PROOF_BIKE = {
  name: "Trek FX 2 Hybrid",
  conditionGrade: "B",
  daysToSell: 4,
  soldFor: 255,
  photoId: "1485965120184-e220f721d03e",
  imageAlt: "Hybrid bicycle leaning against a plain wall",
};

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

function EstimateCard({ state, offer }: { state: ChatState; offer: number | null }) {
  const shown = runningEstimate(state);
  const step = stepOf(state);
  const label = offer !== null ? "Your repick offer" : step === 0 ? "Typical payout" : "Running estimate";
  const note =
    offer !== null
      ? `Locked in — ${labelOf(URGENCY_CHIPS, state.urgency as UrgencyId).toLowerCase()} payout.`
      : step === 0
        ? "Answer the chat to replace this placeholder with your real number."
        : `Still factoring in ${step === 1 ? "what's missing or wrong" : "how soon you need the cash"}.`;

  return (
    <div
      className="flex flex-col gap-2 rounded-3xl border border-[#22C55E]/30 p-5"
      style={{ backgroundColor: ACCENT_PANEL }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#22C55E]">
        {label}
      </p>
      <p
        style={DISPLAY_FONT}
        className="text-[40px] font-bold leading-none tracking-[-0.02em] text-[#F5F5F7] tabular-nums"
      >
        ${shown}
      </p>
      <p className="text-[13px] leading-[1.5] text-[#A1A1AA]">{note}</p>
    </div>
  );
}

function RecentSaleCard() {
  return (
    <div className="flex gap-3 rounded-3xl border border-white/10 bg-[#141419] p-4">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#1C1C22]">
        <Image
          src={unsplash(PROOF_BIKE.photoId, 240)}
          alt={PROOF_BIKE.imageAlt}
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1.5">
        <p className="truncate text-[14px] font-bold text-[#F5F5F7]">{PROOF_BIKE.name}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-[#F5F5F7]">
            <BadgeCheck className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
            Grade {PROOF_BIKE.conditionGrade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-[#F5F5F7]">
            <ShieldCheck className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
            Verified
          </span>
        </div>
        <p className="text-[13px] font-semibold tabular-nums text-[#A1A1AA]">
          Sold for ${PROOF_BIKE.soldFor} in {PROOF_BIKE.daysToSell} days
        </p>
      </div>
    </div>
  );
}

export function Hero({
  state,
  offer,
  onAnswerCondition,
  onAnswerIssue,
  onAnswerUrgency,
  onRestart,
}: {
  state: ChatState;
  offer: number | null;
  onAnswerCondition: (id: ConditionId) => void;
  onAnswerIssue: (id: IssueId) => void;
  onAnswerUrgency: (id: UrgencyId) => void;
  onRestart: () => void;
}) {
  return (
    <section id="top" className="relative bg-[#0B0B0F] pb-20 pt-14 md:pt-20">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#22C55E]">
              Secondhand bikes, priced in seconds
            </p>
            {/* Mobile vs. desktop clamp kept separate so the 375px headline
                never has to share a single curve with the 1920px one. */}
            <h1
              style={DISPLAY_FONT}
              className="mt-5 max-w-[16ch] text-[clamp(2.25rem,1.6rem+3vw,3.25rem)] font-bold leading-[0.98] tracking-[-0.02em] text-[#F5F5F7] lg:text-[clamp(3rem,1.4rem+3.6vw,4.75rem)]"
            >
              Three taps. One real offer.
            </h1>
            {/* 539px at 18px body copy -> 539/(0.44*18) ≈ 68 chars, under the
                75-char cap with margin (see tokens.ts). */}
            <p className="mt-6 max-w-[539px] text-[18px] leading-[1.6] text-[#A1A1AA]">
              No listing to write, no haggling thread — tap through three
              quick questions below and watch your payout build in real
              time, right here.
            </p>

            <div className="mt-8">
              <ChatWidget
                state={state}
                onAnswerCondition={onAnswerCondition}
                onAnswerIssue={onAnswerIssue}
                onAnswerUrgency={onAnswerUrgency}
                onRestart={onRestart}
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="flex flex-col gap-4">
              <EstimateCard state={state} offer={offer} />
              <RecentSaleCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
