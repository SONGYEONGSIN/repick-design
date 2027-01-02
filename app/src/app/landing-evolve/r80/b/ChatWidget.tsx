"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import {
  buildTranscript,
  stepOf,
  CONDITION_CHIPS,
  ISSUE_CHIPS,
  URGENCY_CHIPS,
  type Bubble,
  type ChatState,
  type ConditionId,
  type IssueId,
  type UrgencyId,
} from "./data";
import { useCanAnimate } from "./useMotionSafe";
import { FOCUS } from "./tokens";

function ChipButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border border-white/15 bg-[#17171C] px-4 py-2.5 text-[13px] font-semibold text-[#F5F5F7] transition-colors duration-150 ease-out hover:border-[#22C55E] hover:bg-[#15241A] hover:text-[#22C55E] active:scale-[0.97] motion-reduce:transition-none ${FOCUS}`}
    >
      {label}
    </button>
  );
}

function BubbleRow({
  bubble,
  canAnimate,
  delay,
}: {
  bubble: Bubble;
  canAnimate: boolean;
  delay: number;
}) {
  const isUser = bubble.role === "user";
  const content = (
    <div
      className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[14px] leading-[1.5] ${
        isUser
          ? "ml-auto bg-[#22C55E] font-semibold text-[#0B0B0F]"
          : "bg-[#1C1C22] text-[#F5F5F7]"
      }`}
    >
      {bubble.text}
    </div>
  );

  if (!canAnimate) {
    return <li>{content}</li>;
  }

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {content}
    </motion.li>
  );
}

export function ChatWidget({
  state,
  onAnswerCondition,
  onAnswerIssue,
  onAnswerUrgency,
  onRestart,
}: {
  state: ChatState;
  onAnswerCondition: (id: ConditionId) => void;
  onAnswerIssue: (id: IssueId) => void;
  onAnswerUrgency: (id: UrgencyId) => void;
  onRestart: () => void;
}) {
  const step = stepOf(state);
  const bubbles = useMemo(() => buildTranscript(state), [state]);
  const canAnimate = useCanAnimate();
  const lastAssistantText = useMemo(() => {
    for (let i = bubbles.length - 1; i >= 0; i -= 1) {
      if (bubbles[i].role === "assistant") return bubbles[i].text;
    }
    return "";
  }, [bubbles]);

  return (
    <div
      className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#121216] p-5 sm:p-6"
      role="group"
      aria-label="Sell your bike — quick-reply chat"
    >
      {/* The one live region on this page. It announces only the newest
          assistant/offer bubble text, never the full transcript, and nothing
          else on the page uses aria-live — one mechanism, one announcement
          per tap. */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {lastAssistantText}
      </div>

      <ol className="flex flex-col gap-2.5" aria-label="Conversation transcript">
        {bubbles.map((bubble, i) => (
          <BubbleRow
            key={bubble.id}
            bubble={bubble}
            canAnimate={canAnimate}
            delay={i === bubbles.length - 1 ? 0.08 : 0}
          />
        ))}
      </ol>

      {step < 3 ? (
        <div className="flex flex-col gap-2">
          <p
            id="chat-chip-label"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]"
          >
            Quick replies
          </p>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-labelledby="chat-chip-label"
          >
            {step === 0 &&
              CONDITION_CHIPS.map((c) => (
                <ChipButton key={c.id} label={c.label} onClick={() => onAnswerCondition(c.id)} />
              ))}
            {step === 1 &&
              ISSUE_CHIPS.map((c) => (
                <ChipButton key={c.id} label={c.label} onClick={() => onAnswerIssue(c.id)} />
              ))}
            {step === 2 &&
              URGENCY_CHIPS.map((c) => (
                <ChipButton key={c.id} label={c.label} onClick={() => onAnswerUrgency(c.id)} />
              ))}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onRestart}
          className={`inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-semibold text-[#F5F5F7] transition-colors duration-150 ease-out hover:border-[#22C55E] hover:text-[#22C55E] motion-reduce:transition-none ${FOCUS}`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Start over
        </button>
      )}
    </div>
  );
}
