"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { PAIRS, compactStatFor, headlineFor, type PairId } from "./data";
import {
  ACCENT_FILL,
  ACCENT_TEXT,
  EYEBROW,
  FLAGGED_HEX,
  FOCUS_RING,
  FOCUS_RING_ON_ACCENT,
  GOOD_HEX,
  MUTED_TEXT,
  ON_ACCENT_TEXT,
  PROSE_460,
} from "./tokens";
import { Reveal } from "./Reveal";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ClosingCTA({ pair }: { pair: PairId }) {
  const inputId = useId();
  const errorId = useId();
  const statusId = useId();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const valid = EMAIL_PATTERN.test(email.trim());
  const showError = touched && !valid && !submitted;
  const stat = compactStatFor(pair);
  const config = PAIRS[pair];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (valid) {
      setSubmitted(true);
    }
  }

  return (
    <section id="start" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <Reveal
          className="flex flex-col items-start gap-6 rounded-[28px] border border-[#E4DFD4] bg-white p-6 sm:p-10"
          delay={0}
        >
          <div>
            <p className={`${EYEBROW} ${ACCENT_TEXT}`}>
              Right now you&apos;re viewing: {config.label}
            </p>
            <h2
              className="mt-3 text-[clamp(1.75rem,1.3rem+2.2vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#15140F] [font-family:var(--font-display-grotesk)]"
            >
              The gap right now: <span className={`${ACCENT_TEXT} tabular-nums`}>{stat.value}</span>
            </h2>
            <p className={`${PROSE_460} mt-3 text-[16px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
              {headlineFor(pair)} That number moves every time the comparison above changes —
              it&apos;s the same arithmetic we run against your item the moment you list it.
            </p>
          </div>

          <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-end">
            <a
              href="#top"
              className={`inline-flex items-center justify-center rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT} px-6 py-3 text-[14px] font-semibold ${FOCUS_RING_ON_ACCENT}`}
            >
              Start your verified listing
            </a>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex w-full max-w-[380px] flex-col gap-1.5 sm:max-w-[320px]"
            >
              <label htmlFor={inputId} className="text-[12px] font-semibold text-[#15140F]">
                Or get the full ledger emailed to you
              </label>
              <div className="flex gap-2">
                <input
                  id={inputId}
                  type="email"
                  name="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitted(false);
                  }}
                  onBlur={() => setTouched(true)}
                  aria-invalid={showError}
                  aria-describedby={showError ? errorId : statusId}
                  className={`min-w-0 flex-1 rounded-full border bg-white px-4 py-2.5 text-[14px] text-[#15140F] placeholder:text-[#9C968C] ${FOCUS_RING}`}
                  style={{ borderColor: showError ? FLAGGED_HEX : "#E4DFD4" }}
                />
                <button
                  type="submit"
                  className={`shrink-0 rounded-full border px-4 py-2.5 text-[13px] font-semibold text-[#15140F] hover:border-[#A8430F] ${FOCUS_RING}`}
                  style={{ borderColor: "#E4DFD4" }}
                >
                  Send
                </button>
              </div>
              <p id={statusId} aria-live="polite" className="min-h-[18px] text-[12px] font-normal">
                {showError ? (
                  <span id={errorId} style={{ color: FLAGGED_HEX }}>
                    Enter a valid email address.
                  </span>
                ) : submitted ? (
                  <span className="inline-flex items-center gap-1" style={{ color: GOOD_HEX }}>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Sent — check your inbox.
                  </span>
                ) : (
                  <span className={MUTED_TEXT}>No spam, one ledger, unsubscribe anytime.</span>
                )}
              </p>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
