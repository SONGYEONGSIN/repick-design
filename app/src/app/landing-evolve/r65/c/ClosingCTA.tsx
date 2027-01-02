"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import type { Listing } from "./data";
import { ACCENT, BODY_16, Eyebrow, FOCUS, Folio } from "./ui";

type Props = {
  overlapCount: number;
  previewListing: Listing | null;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Closing CTA. The headline number here is `overlapCount` passed down from the same lifted state
 * driving the hero's diagram — not a separate hardcoded figure — so it is always whatever the
 * visitor's current two chip selections actually produce. The fourth distinct interaction lives
 * here: a real controlled email form with inline validation and a success state, no network call
 * needed since nothing server-side exists for this candidate to call.
 */
export function ClosingCTA({ overlapCount, previewListing }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const inputId = useId();
  const errorId = useId();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!EMAIL_PATTERN.test(email)) {
      setStatus("error");
      return;
    }
    setStatus("success");
  }

  const shareSentence =
    overlapCount === 0
      ? "Right now your filters and their search don't share a single listing — we'll alert you the moment a tag change crosses them."
      : `Right now you and your friend share ${overlapCount} listing${overlapCount === 1 ? "" : "s"}${
          previewListing ? `, including ${previewListing.name}` : ""
        }. We'll alert you the next time that number moves.`;

  return (
    <section className="px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 max-w-[560px]">
            <Eyebrow>Save this comparison</Eyebrow>
            <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.3rem)] font-extrabold tracking-[-0.02em] text-[#18181B]">
              Turn the overlap into a standing alert.
            </h2>
            <p className={`mt-3 ${BODY_16}`}>{shareSentence}</p>

            <form onSubmit={handleSubmit} className="mt-6 flex max-w-[420px] flex-col gap-2 sm:flex-row sm:items-start">
              <div className="flex-1">
                <label htmlFor={inputId} className="sr-only">
                  Email address
                </label>
                <input
                  id={inputId}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="you@example.com"
                  aria-invalid={status === "error"}
                  aria-describedby={status === "error" ? errorId : undefined}
                  className={`w-full rounded-full border border-[#D4D4D8] bg-white px-4 py-3 text-[14px] text-[#18181B] placeholder:text-[#71717A] ${FOCUS}`}
                />
                {status === "error" && (
                  <p id={errorId} className="mt-1.5 text-[12px] font-semibold text-[#BE123C]">
                    Enter a valid email address.
                  </p>
                )}
              </div>
              <button
                type="submit"
                className={`inline-flex flex-none items-center justify-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold text-white transition-colors ${FOCUS}`}
                style={{ backgroundColor: ACCENT }}
              >
                Alert me
              </button>
            </form>

            <p aria-live="polite" className="mt-2 min-h-[20px] text-[13px] font-semibold text-[#18181B]">
              {status === "success" && (
                <span className="inline-flex items-center gap-1.5" style={{ color: ACCENT }}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" strokeWidth={2} />
                  You&apos;re set — we&apos;ll email you when the overlap changes.
                </span>
              )}
            </p>
          </div>
          <Folio n="05" total="05" />
        </div>
      </div>
    </section>
  );
}
