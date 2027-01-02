"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CircleCheck, CircleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { criterionLabel, type CriterionId, type RankedListing } from "./data";

interface ClosingCtaProps {
  ranked: RankedListing[];
  order: CriterionId[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ClosingCta({ ranked, order }: ClosingCtaProps) {
  const prefersReducedMotion = useReducedMotion();
  const leader = ranked[0];
  const topLabel = criterionLabel(order[0]);
  const errorId = useId();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus("error");
      return;
    }
    setStatus("success");
  }

  return (
    <section
      id="get-matched"
      className="border-t border-zinc-200 bg-[#FAFAFA] px-6 py-24 sm:px-10 lg:px-16 lg:py-28"
    >
      <motion.div
        initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-[720px] text-center"
      >
        <p className="text-[13px] font-normal tracking-[0.28em] text-zinc-600">
          GET MATCHED
        </p>
        <h2 className="mx-auto mt-4 max-w-[30rem] text-[clamp(2rem,6.5vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-[#111113] font-[family-name:var(--font-display-wide)]">
          Rank it your way. We&apos;ll find the match.
        </h2>

        {/* Required causal-chain check: this reads the exact same ranked/order state the
            hero produced — if you changed the order above, this sentence is already
            different, with no re-render of the hero required. */}
        <p className="mx-auto mt-5 max-w-[28rem] text-[15px] leading-[1.6] text-zinc-600">
          Based on how you last ranked things, your top match is{" "}
          <span className="font-semibold text-[#111113]">{leader.name}</span> at{" "}
          <span className="font-semibold" style={{ color: "#047857" }}>
            {leader.score}%
          </span>{" "}
          — because you prioritized {topLabel}.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-8 flex max-w-[26rem] flex-col gap-3 sm:flex-row sm:items-start"
        >
          <div className="flex-1 text-left">
            <label htmlFor="cta-email" className="sr-only">
              Email address
            </label>
            <input
              id="cta-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              aria-invalid={status === "error"}
              aria-describedby={status === "error" ? errorId : undefined}
              className="w-full rounded-[8px] border border-zinc-500 bg-white px-4 py-3 text-[15px] text-[#111113] placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            />
            {status === "error" && (
              <p
                id={errorId}
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-[13px] text-[#111113]"
              >
                <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Enter a valid email address to continue.
              </p>
            )}
            {status === "success" && (
              <p
                role="status"
                className="mt-2 flex items-center gap-1.5 text-[13px]"
                style={{ color: "#047857" }}
              >
                <CircleCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                You&apos;re on the list — we&apos;ll send your ranked matches.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#059669] px-5 py-3 text-[15px] font-semibold text-[#111113] transition-colors hover:bg-[#047857] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
          >
            Get matched
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <p className="mx-auto mt-4 max-w-[22rem] text-[12px] text-zinc-500">
          Free to try. No card required. Unsubscribe any time.
        </p>
      </motion.div>
    </section>
  );
}
