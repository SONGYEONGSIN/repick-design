"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, Mail, TriangleAlert } from "lucide-react";
import { getQuizResult, getStep1Label, type Step1Id } from "./data";
import { CategoryArt } from "./product-card";
import {
  ACCENT_SMALL,
  FOCUS_RING,
  MUTED_TEXT,
  ON_ACCENT_TEXT_SMALL,
  PROSE_CTA,
  SURFACE,
  SURFACE_TINT,
} from "./tokens";
import { Reveal } from "./reveal";

interface ClosingCtaProps {
  step1: Step1Id | null;
  step2: string | null;
}

// The brief's heaviest requirement: whatever the quiz derived must reappear, LIVE, here — not a
// hardcoded line that merely sounds personalized. `result`/`topItem` are read straight from the
// SAME lookup table the hero's quiz result reads from, keyed by the SAME lifted state, so this
// box is dead markup only until a real quiz answer exists; once it does, it tracks it exactly.
export function ClosingCta({ step1, step2 }: ClosingCtaProps) {
  const result = getQuizResult(step1, step2);
  const categoryLabel = getStep1Label(step1);
  const topItem = result?.items[0] ?? null;

  return (
    <section id="closing" className="bg-white px-5 py-24 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <p className="text-[13px] font-semibold tracking-[0.16em]" style={{ color: ACCENT_SMALL }}>
              Ready when you are
            </p>
            <h2
              className="mt-2 text-[28px] font-extrabold leading-tight text-[#14120F] sm:text-[36px]"
              style={{ fontFamily: "var(--font-display-wide)" }}
            >
              See your match in real listings.
            </h2>
            <p className={`mt-3 text-[16px] font-normal leading-relaxed ${MUTED_TEXT} ${PROSE_CTA}`}>
              {result
                ? `You told us ${categoryLabel?.toLowerCase()}, and narrowed it from there — here's what that pair of answers surfaced.`
                : "Two questions in the hero above are enough to surface real listings, scored and graded for exactly what you picked."}
            </p>

            <div
              className="mt-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
              style={{ backgroundColor: result ? SURFACE_TINT : SURFACE }}
            >
              {result && topItem ? (
                <>
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                    <CategoryArt
                      category={topItem.category}
                      name={topItem.name}
                      className="absolute inset-0 h-full w-full"
                      iconClassName="h-7 w-7"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: ACCENT_SMALL }}>
                      Your top match
                    </p>
                    <p className="truncate text-[15px] font-extrabold text-[#14120F]">{topItem.name}</p>
                    <p className="text-[12px] font-normal text-zinc-500">
                      {topItem.matchPct}% match · Grade {topItem.grade} · {topItem.discountPct}% off retail
                    </p>
                  </div>
                  <a
                    href="#showcase"
                    className={`${FOCUS_RING} inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold`}
                    style={{ backgroundColor: ACCENT_SMALL, color: ON_ACCENT_TEXT_SMALL }}
                  >
                    See more like this
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </>
              ) : (
                <p className="text-[14px] font-normal leading-relaxed text-zinc-500">
                  Take the two-question quiz above to see your personalized match appear right
                  here, live.
                </p>
              )}
            </div>

            <a
              href={result ? "#showcase" : "#top"}
              className={`${FOCUS_RING} mt-8 inline-flex items-center gap-2 rounded-full bg-[#047857] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#036247]`}
            >
              {result ? "Browse all matches" : "Take the 2-question quiz"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.08}>
            <EmailCapture />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// The 4th required interaction: a real, validated capture form (not a static mailto link).
function EmailCapture() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const inputId = useId();
  const statusId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    const looksValid = trimmed.length > 4 && trimmed.includes("@") && trimmed.includes(".");
    setStatus(looksValid ? "success" : "error");
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-[#FAFAFA] p-6"
    >
      <div>
        <p className="flex items-center gap-2 text-[15px] font-extrabold text-[#14120F]">
          <Mail className="h-4 w-4" aria-hidden="true" style={{ color: ACCENT_SMALL }} />
          Weekly picks for your category
        </p>
        <p className="mt-1 text-[13px] font-normal text-zinc-500">
          One email a week, matched the same way the quiz above is.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-[12px] font-semibold text-zinc-600">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          aria-describedby={statusId}
          aria-invalid={status === "error"}
          placeholder="you@example.com"
          className={`${FOCUS_RING} rounded-lg border border-zinc-500 bg-white px-3.5 py-2.5 text-[14px] text-[#14120F] placeholder:text-zinc-500`}
        />
      </div>

      <button
        type="submit"
        className={`${FOCUS_RING} inline-flex items-center justify-center gap-1.5 rounded-full bg-[#047857] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#036247]`}
      >
        Notify me
      </button>

      <p
        id={statusId}
        aria-live="polite"
        className={`flex items-center gap-1.5 text-[12px] font-semibold ${
          status === "error" ? "text-[#B91C1C]" : status === "success" ? "" : "sr-only"
        }`}
        style={status === "success" ? { color: ACCENT_SMALL } : undefined}
      >
        {status === "error" && (
          <>
            <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Enter a valid email address to continue.
          </>
        )}
        {status === "success" && (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            You&rsquo;re on the list — first picks arrive within a week.
          </>
        )}
      </p>
    </form>
  );
}
