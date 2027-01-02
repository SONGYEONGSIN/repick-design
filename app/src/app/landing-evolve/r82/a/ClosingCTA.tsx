"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { HERO_SERIES, MONTHS, NOW_INDEX } from "./data";
import { compCountAt, fairEstimateAt, formatUsd, priceAt, verdictAt, VERDICT_COPY } from "./model";
import { FOCUS_RING, MUTED_TEXT, STAT_LABEL, PROSE_16 } from "./theme";

/**
 * Section 5 \u2014 the closing echo is computed from `heroIndex`, the same lifted scrub position
 * from the Hero, every render: drag the Hero scrubber, scroll down, and this sentence has
 * already changed to match. It never falls back to a hardcoded number.
 */
export function ClosingCTA({ heroIndex }: { heroIndex: number }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const inputId = useId();
  const errorId = useId();
  const [error, setError] = useState<string | null>(null);

  const verdict = verdictAt(HERO_SERIES, heroIndex);
  const price = priceAt(HERO_SERIES, heroIndex);
  const fair = fairEstimateAt(HERO_SERIES, heroIndex);
  const comps = compCountAt(HERO_SERIES, heroIndex);
  const isNow = heroIndex === NOW_INDEX;

  const echo =
    verdict === "below"
      ? `Right now it's ${formatUsd(price)} against a ${formatUsd(fair)} fair estimate \u2014 backed by ${comps} comparable sales.`
      : verdict === "above"
        ? `At ${MONTHS[heroIndex].date}, it was priced above the ${formatUsd(fair)} fair estimate from ${comps} comparable sales.`
        : verdict === "thin"
          ? `At ${MONTHS[heroIndex].date}, only ${comps} comparable sales existed \u2014 too thin to call yet.`
          : `At ${MONTHS[heroIndex].date}, ${formatUsd(price)} sat inside the fair range backed by ${comps} comparable sales.`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@") || !email.includes(".")) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setSubmitted(true);
  }

  return (
    <section id="cta" className="border-t border-white/10 px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl text-center">
        <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>{VERDICT_COPY[verdict].label}</p>
        <h2
          className="mt-3 text-[clamp(1.9rem,3vw+1rem,3rem)] font-extrabold tracking-[-0.02em] text-white"
          style={{ fontFamily: "var(--font-display-mono)" }}
        >
          See your item&apos;s price history before you list it
        </h2>
        <p className={`mx-auto mt-4 ${PROSE_16} text-base font-normal leading-[1.6] text-zinc-300`}>
          {isNow ? "As of today: " : ""}
          {echo}
        </p>

        {submitted ? (
          <p role="status" className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-rose-300">
            <CheckCircle2 size={18} aria-hidden="true" />
            {"You're on the list \u2014 we'll email you when Fairmark opens up for your items."}
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
            <label htmlFor={inputId} className="sr-only">
              Email address
            </label>
            <input
              id={inputId}
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={`w-full min-w-0 rounded-full border border-white/15 bg-white/[0.04] px-4 py-3 text-sm font-normal text-white placeholder:text-zinc-400 ${FOCUS_RING}`}
            />
            <button
              type="submit"
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0F] hover:bg-zinc-200 ${FOCUS_RING}`}
            >
              Get early access
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        )}
        {error ? (
          <p id={errorId} role="alert" className="mt-2 text-xs font-semibold text-rose-300">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
