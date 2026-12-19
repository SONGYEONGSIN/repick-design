"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import type { Answers } from "./data";
import { ACCENT_FILL, FOCUS_RING, MUTED_TEXT, ON_ACCENT_FILL_TEXT } from "./tokens";

type StepKey = keyof Answers;

interface Option {
  value: string;
  label: string;
  hint: string;
}

interface Question {
  key: StepKey;
  prompt: string;
  options: Option[];
}

export const QUESTIONS: Question[] = [
  {
    key: "useCase",
    prompt: "What will you shoot most?",
    options: [
      { value: "travel", label: "Travel & everyday", hint: "Light, grab-and-go bodies" },
      { value: "portrait", label: "Portrait & studio", hint: "Full-frame, controlled light" },
      { value: "street", label: "Street & documentary", hint: "Quiet shutters, quick focus" },
      { value: "video", label: "Video & motion", hint: "Stabilized, clean footage" },
    ],
  },
  {
    key: "budget",
    prompt: "What's your budget?",
    options: [
      { value: "under800", label: "Under $800", hint: "Film bodies and APS-C kits" },
      { value: "mid", label: "$800 – $1,600", hint: "Most mirrorless bodies" },
      { value: "high", label: "$1,600 – $3,000", hint: "Full-frame and rangefinders" },
      { value: "open", label: "No limit yet", hint: "Keep every price in view" },
    ],
  },
  {
    key: "condition",
    prompt: "How particular are you about condition?",
    options: [
      { value: "mint", label: "Mint only", hint: "No visible wear, ever" },
      { value: "light", label: "Light wear is fine", hint: "As long as it's graded accurately" },
      { value: "any", label: "Any working body", hint: "Function over finish" },
    ],
  },
  {
    key: "availability",
    prompt: "How soon do you need it?",
    options: [
      { value: "today", label: "Ships today", hint: "In a verified seller's hands now" },
      { value: "weeks", label: "Within two weeks", hint: "A short inspection wait is fine" },
      { value: "norush", label: "No rush", hint: "Show me everything that fits" },
    ],
  },
];

const STEP_LABELS = ["Use", "Budget", "Condition", "Timing"];

interface QuizProps {
  answers: Answers;
  step: number;
  onAnswer: (key: StepKey, value: string) => void;
  onJumpTo: (step: number) => void;
}

export function Quiz({ answers, step, onAnswer, onJumpTo }: QuizProps) {
  const shouldReduceMotion = useReducedMotion();
  const question = QUESTIONS[step];
  const isComplete = step >= QUESTIONS.length;

  return (
    <div className="rounded-2xl border border-[#28282F] bg-[#1C1C24] p-5 sm:p-6">
      {/* Step progress -- text + icon carry the state, never color alone. Completed steps are
          real buttons so an answer can be revisited without restarting the sequence. */}
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2" aria-label="Intake progress">
        {STEP_LABELS.map((label, i) => {
          const answeredValue = [answers.useCase, answers.budget, answers.condition, answers.availability][i];
          const answeredLabel = QUESTIONS[i].options.find((o) => o.value === answeredValue)?.label;
          const isDone = i < step;
          const isCurrent = i === step;
          return (
            <li key={label} className="flex items-center">
              {isDone ? (
                <button
                  type="button"
                  onClick={() => onJumpTo(i)}
                  className={`flex items-center gap-1 rounded-full bg-[#645CF0] px-2.5 py-1 text-[11px] font-semibold text-white ${FOCUS_RING}`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">Edit step {i + 1}, </span>
                  {label}
                  {answeredLabel ? <span className="font-normal text-white">: {answeredLabel}</span> : null}
                </button>
              ) : (
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    isCurrent ? "bg-white/10 text-white" : "text-[#A1A1AA]"
                  }`}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {i + 1}. {label}
                </span>
              )}
              {i < STEP_LABELS.length - 1 ? (
                <span className="mx-1.5 h-px w-3 bg-[#28282F]" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="relative mt-5 min-h-[196px] sm:min-h-[176px]">
        <AnimatePresence mode="wait" initial={false}>
          {!isComplete ? (
            <motion.div
              key={question.key}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
            >
              <fieldset>
                <legend className="text-[17px] font-extrabold leading-snug text-white sm:text-[19px]">
                  {question.prompt}
                </legend>
                <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {question.options.map((opt) => {
                    const selected = answers[question.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onAnswer(question.key, opt.value)}
                        className={`${FOCUS_RING} group rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          selected
                            ? `${ACCENT_FILL} border-transparent ${ON_ACCENT_FILL_TEXT}`
                            : "border-[#28282F] bg-[#15151B] text-white hover:border-[#645CF0]/60"
                        }`}
                      >
                        <span className="block text-[13.5px] font-semibold leading-tight">{opt.label}</span>
                        <span
                          className={`mt-0.5 block text-[12px] leading-snug ${
                            selected ? "text-white" : MUTED_TEXT
                          }`}
                        >
                          {opt.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </motion.div>
          ) : (
            <motion.div
              key="complete"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
              className="flex h-full flex-col justify-center gap-2"
            >
              <p className="text-[17px] font-extrabold leading-snug text-white sm:text-[19px]">
                All four answers are in.
              </p>
              <p className={`text-[13.5px] leading-relaxed ${MUTED_TEXT}`}>
                Edit any step above to see the shortlist move again, or scroll down to see what
                qualified.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export { STEP_LABELS };
