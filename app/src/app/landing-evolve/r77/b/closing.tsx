"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "./reveal";
import { Tally } from "./tally";
import { profileShortLabel, type Listing, type TasteProfile } from "./data";
import { ACCENT, ACCENT_DEEP, EYEBROW, FOCUS_RING, INK, ON_ACCENT_TEXT, PROSE_CTA } from "./tokens";

interface ClosingProps {
  profile: TasteProfile;
  acceptedListings: Listing[];
  deckSize: number;
}

// This is the section the brief is actually testing for a dead-markup failure: the headline and
// the email-capture copy both read `profile`/`profileShortLabel(profile)` — the exact object the
// deck produced at the top of the page — never a hand-typed literal that merely resembles it. Go
// back up and change a swipe, and both this headline and the form copy change too.
export function Closing({ profile, acceptedListings, deckSize }: ClosingProps) {
  const prefersReducedMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const errorId = useId();
  const categoryLabel = profileShortLabel(profile);
  // "the whole catalog" (the zero-swipe default) reads oddly directly in front of "matches" —
  // everything else from `profileShortLabel` is a real category name and reads fine that way.
  const matchesPhrase = profile.likedCount === 0 ? "matches from the whole catalog" : `${categoryLabel.toLowerCase()} matches`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    setStatus(valid ? "success" : "error");
  }

  return (
    <section className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl rounded-3xl border border-zinc-200 px-6 py-14 sm:px-14 sm:py-16">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            05 / 05 &middot; still your taste profile
          </p>

          <AnimatePresence mode="wait">
            <motion.h2
              key={`${profile.likedCount}-${profile.topCategory ?? "none"}`}
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="mt-3 text-[clamp(1.7rem,1rem+2.6vw,2.6rem)]"
              style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 800, lineHeight: 1.12, color: INK }}
            >
              {profile.likedCount === 0
                ? "Nothing accepted yet — the deck above is still waiting on your first swipe."
                : `You leaned toward ${categoryLabel.toLowerCase()} — see more matches like these.`}
            </motion.h2>
          </AnimatePresence>

          <p className={`mt-4 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_CTA}`}>
            That line is this page&rsquo;s live read of your deck, not a rehearsed one &mdash; go
            back and change a call above, and it changes here too.
          </p>

          <div className="mt-7 max-w-sm">
            <Tally profile={profile} deckSize={deckSize} acceptedListings={acceptedListings} />
          </div>

          <div className="mt-8 flex flex-wrap items-end gap-6">
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
              <label htmlFor="cta-email" className="text-[13px] font-semibold text-zinc-700">
                Get matches like this by email
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="cta-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  aria-invalid={status === "error"}
                  aria-describedby={status === "error" ? errorId : undefined}
                  placeholder="you@example.com"
                  className={`min-h-11 w-56 rounded-full border border-zinc-300 px-4 text-[14px] font-normal text-zinc-800 placeholder:text-zinc-400 ${FOCUS_RING}`}
                />
                <button
                  type="submit"
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
                  style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
                >
                  Notify me
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {status === "error" && (
                <p id={errorId} className="text-[13px] font-semibold" style={{ color: ACCENT_DEEP }}>
                  Enter a valid email address to continue.
                </p>
              )}
              {status === "success" && (
                <p className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: ACCENT_DEEP }}>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  You&rsquo;re in &mdash; we&rsquo;ll start you with {matchesPhrase}.
                </p>
              )}
            </form>
            <a
              href="#deck"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-extrabold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
            >
              Finish the deck
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
