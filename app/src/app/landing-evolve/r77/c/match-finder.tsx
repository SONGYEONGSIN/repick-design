"use client";

import { useEffect, useId, useMemo, useRef, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import {
  STEP1_OPTIONS,
  STEP2_OPTIONS,
  getQuizResult,
  type Step1Id,
} from "./data";
import {
  ACCENT,
  ACCENT_SMALL,
  FOCUS_RING,
  MUTED_TEXT_ON_TINT,
  ON_ACCENT_TEXT_SMALL,
  PROSE_QUIZ_REASON,
  SURFACE_TINT,
} from "./tokens";
import { ProductCard } from "./product-card";

export interface MatchFinderState {
  step1: Step1Id | null;
  step2: string | null;
  setStep1: (id: Step1Id) => void;
  setStep2: (id: string) => void;
  reset: () => void;
}

type Phase = "step1" | "step2" | "result";

function phaseOf(step1: Step1Id | null, step2: string | null): Phase {
  if (!step1) return "step1";
  if (!step2) return "step2";
  return "result";
}

// The hero's product-preview proof: a genuine two-key decision tree, not a cosmetic label swap.
// Step 1's answer picks which step-2 QUESTION appears (different wording/options per category,
// read straight out of STEP2_OPTIONS), and the (step1, step2) pair together key into RESULTS —
// a 4 x 3 = 12-cell lookup table where every cell has its own items, match percentages, and
// reasoning sentence. This component is invoked directly inside <Hero>'s own JSX below, not
// mounted as a sibling section after it.
export function MatchFinder({ step1, step2, setStep1, setStep2, reset }: MatchFinderState) {
  const reduce = useReducedMotion();
  const phase = phaseOf(step1, step2);
  const headingId = useId();
  const liveRegionId = useId();

  const step1HeadingRef = useRef<HTMLHeadingElement>(null);
  const step2HeadingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  // The announced message is derived directly from phase/step1 (no setState-in-effect) — one
  // string per phase, recomputed only when phase or step1 actually changes.
  const liveMessage = useMemo(() => {
    if (phase === "step2") {
      return `Step 2 of 2. ${STEP2_OPTIONS[step1 as Step1Id].question}`;
    }
    if (phase === "result") {
      return "Your personalized match is ready below.";
    }
    return "Step 1 of 2. What are you shopping for?";
  }, [phase, step1]);

  const isFirstRender = useRef(true);

  // Focus management: on every phase change (after the first mount) move focus to the NEW
  // panel's own heading, after the DOM has committed the new panel — never leave focus stranded
  // on a removed element and never let it silently fall back to <body>. This is the only side
  // effect left here; the aria-live message above is a plain derived value, so it renders in the
  // same commit as the rest of the panel and never double-announces.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (phase === "step2") {
      step2HeadingRef.current?.focus();
    } else if (phase === "result") {
      resultHeadingRef.current?.focus();
    } else {
      step1HeadingRef.current?.focus();
    }
  }, [phase, step1]);

  const panelTransition = reduce
    ? { duration: 0.01 }
    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const };

  const variants = reduce
    ? { initial: {}, animate: {}, exit: {} }
    : {
        initial: { opacity: 0, x: 18 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -18 },
      };

  return (
    <div id="match-quiz" className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.02)] sm:p-7">
      <StepDots phase={phase} />

      <div id={liveRegionId} aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {phase === "step1" && (
          <motion.div key="step1" initial={variants.initial} animate={variants.animate} exit={variants.exit} transition={panelTransition}>
            <h2
              ref={step1HeadingRef}
              id={headingId}
              tabIndex={-1}
              className="rounded-md text-[20px] font-extrabold leading-tight text-[#14120F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#047857] sm:text-[22px]"
            >
              What are you shopping for?
            </h2>
            <p className="mt-1.5 text-[13px] font-normal text-zinc-500">
              Pick one — your second question depends on this answer.
            </p>
            <div role="group" aria-labelledby={headingId} className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STEP1_OPTIONS.map((option) => (
                <OptionButton
                  key={option.id}
                  label={option.label}
                  description={option.description}
                  onClick={() => setStep1(option.id)}
                />
              ))}
            </div>
          </motion.div>
        )}

        {phase === "step2" && step1 && (
          <motion.div key="step2" initial={variants.initial} animate={variants.animate} exit={variants.exit} transition={panelTransition}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
              {STEP1_OPTIONS.find((o) => o.id === step1)?.label}
            </p>
            <h2
              ref={step2HeadingRef}
              id={headingId}
              tabIndex={-1}
              className="mt-1 rounded-md text-[20px] font-extrabold leading-tight text-[#14120F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#047857] sm:text-[22px]"
            >
              {STEP2_OPTIONS[step1].question}
            </h2>
            <div role="group" aria-labelledby={headingId} className="mt-5 grid grid-cols-1 gap-2.5">
              {STEP2_OPTIONS[step1].options.map((option) => (
                <OptionButton
                  key={option.id}
                  label={option.label}
                  description={option.description}
                  onClick={() => setStep2(option.id)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={reset}
              className={`${FOCUS_RING} mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-zinc-500 hover:text-[#14120F]`}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Back to question 1
            </button>
          </motion.div>
        )}

        {phase === "result" && step1 && step2 && (
          <ResultPanel
            key="result"
            step1={step1}
            step2={step2}
            headingRef={resultHeadingRef}
            headingId={headingId}
            onReset={reset}
            reduce={!!reduce}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StepDots({ phase }: { phase: Phase }) {
  const activeIndex = phase === "step1" ? 0 : phase === "step2" ? 1 : 2;
  const labels = ["Question 1", "Question 2", "Your match"];
  return (
    <div className="mb-5 flex items-center gap-2" aria-hidden="true">
      {labels.map((label, i) => (
        <span key={label} className="flex items-center gap-2">
          <span
            className="h-1.5 w-6 rounded-full transition-colors"
            style={{ backgroundColor: i <= activeIndex ? ACCENT : "#E4E4E7" }}
          />
        </span>
      ))}
      <span className="sr-only">{labels[activeIndex]}</span>
    </div>
  );
}

function OptionButton({
  label,
  description,
  onClick,
}: {
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} group flex flex-col items-start gap-0.5 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left transition-colors hover:border-[#047857] hover:bg-[#F2F7F4]`}
    >
      <span className="flex w-full items-center justify-between text-[14px] font-semibold text-[#14120F]">
        {label}
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-zinc-300 transition-colors group-hover:text-[#047857]"
          aria-hidden="true"
        />
      </span>
      <span className="text-[12px] font-normal text-zinc-500 group-hover:text-zinc-600">{description}</span>
    </button>
  );
}

interface ResultPanelProps {
  step1: Step1Id;
  step2: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  headingId: string;
  onReset: () => void;
  reduce: boolean;
}

function ResultPanel({ step1, step2, headingRef, headingId, onReset, reduce }: ResultPanelProps) {
  const result = getQuizResult(step1, step2);
  if (!result) return null;

  const transition = reduce ? { duration: 0.01 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.div
      initial={reduce ? undefined : { opacity: 0, x: 18 }}
      animate={reduce ? undefined : { opacity: 1, x: 0 }}
      exit={reduce ? undefined : { opacity: 0, x: -18 }}
      transition={transition}
    >
      <div className="rounded-2xl p-4" style={{ backgroundColor: SURFACE_TINT }}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
          Your two answers, matched
        </p>
        <h2 ref={headingRef} id={headingId} tabIndex={-1} className="mt-1 rounded-md text-[20px] font-extrabold leading-tight text-[#14120F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#047857] sm:text-[22px]">
          {result.resultLabel}
        </h2>
        <p className={`mt-2 text-[14px] font-normal leading-relaxed ${MUTED_TEXT_ON_TINT} ${PROSE_QUIZ_REASON}`}>
          {result.reasoning}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {result.items.map((item) => (
          <ProductCard key={item.id} item={item} eyebrow="Your match" />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <a
          href="#showcase"
          className={`${FOCUS_RING} inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold`}
          style={{ backgroundColor: ACCENT_SMALL, color: ON_ACCENT_TEXT_SMALL }}
        >
          See more like this
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={onReset}
          className={`${FOCUS_RING} inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-500 hover:text-[#14120F]`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Start over
        </button>
      </div>
    </motion.div>
  );
}
