"use client";

import {
  ArrowUp,
  Calendar,
  CheckCircle2,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useMemo, useState } from "react";
import { CalendarGrid, TierIcon } from "./calendar";
import { Reveal } from "./reveal";
import type { ApptType, Listing, Tier } from "./data";
import {
  APPT_LABEL,
  CALENDAR_DAYS,
  CAPACITY,
  DEFAULT_APPT,
  DEFAULT_INDEX,
  FULLY_BOOKED_COUNT,
  FULLY_OPEN_COUNT,
  LISTINGS,
  REVIEWS,
  TIER_FEE_NOTE,
  TIER_LABEL,
  TOTAL_BOOKED,
  WINDOW_LABEL,
  formatDateLabel,
  formatDateLong,
  nearestFullyOpenIndex,
  priceFor,
} from "./data";

const INK = "#0B0B0F";
// Applied via inline style, not a `font-[family-name:…]` Tailwind arbitrary class — this repo's
// `@theme inline` block doesn't emit the custom property the way a bracket utility expects to read
// it, so every other round in this codebase sets the display face with `style={{ fontFamily }}`.
const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" };

export default function LandingClient() {
  const [selectedIndex, setSelectedIndex] = useState(DEFAULT_INDEX);
  const [apptType, setApptType] = useState<ApptType>(DEFAULT_APPT);
  const [confirmedIndex, setConfirmedIndex] = useState<number | null>(null);

  const selectedDay = CALENDAR_DAYS[selectedIndex];
  const alternateIndex = useMemo(() => nearestFullyOpenIndex(selectedIndex), [selectedIndex]);
  const alternateDay = CALENDAR_DAYS[alternateIndex];
  const isFull = selectedDay.tier === "full";
  const price = priceFor(apptType, selectedDay.tier);
  const alternatePrice = priceFor(apptType, alternateDay.tier);
  const demandFee = price !== null ? price - priceFor(apptType, "standard")! : 0;

  const ctaLabel = isFull
    ? `Reserve ${formatDateLabel(alternateDay)} instead · $${alternatePrice}`
    : `Reserve ${formatDateLabel(selectedDay)} · $${price}`;

  const closingHeadline = isFull
    ? `${formatDateLabel(selectedDay)} is full — reserve ${formatDateLabel(alternateDay)} instead.`
    : `Reserve ${formatDateLabel(selectedDay)} — $${price}, ${selectedDay.remaining} of ${CAPACITY} left.`;

  function handleSelect(index: number) {
    setSelectedIndex(index);
    setConfirmedIndex(null);
  }

  function handleCtaClick() {
    if (isFull) {
      setSelectedIndex(alternateIndex);
      setConfirmedIndex(null);
    } else {
      setConfirmedIndex(selectedIndex);
    }
  }

  const confirmationText =
    !isFull && confirmedIndex === selectedIndex
      ? `Held — a confirmation goes out for ${formatDateLabel(selectedDay)} at $${price}.`
      : null;

  const tierOrder: Tier[] = ["standard", "elevated", "peak"];

  function jumpToFirstOfTier(tier: Tier) {
    const match = CALENDAR_DAYS.find((d) => d.tier === tier);
    if (match) handleSelect(match.index);
  }

  return (
    <div className="bg-[#0B0B0F] text-white">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
          repick
          <span className="text-zinc-400">/ dock</span>
        </div>
      </div>

      <main>
      {/* 1. HERO — headline, subhead and the live scheduling calendar, all in one fold. */}
      <section id="hero" className="relative border-b border-zinc-900 px-4 pb-16 pt-10 sm:px-6 sm:pb-20 lg:px-8 lg:pb-28">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-12">
            <div className="lg:pt-6">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
                <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                Intake scheduling
              </p>
              <h1
                className="mt-5 text-[clamp(28px,8.5vw,40px)] font-extrabold leading-[1.05] tracking-tight text-white lg:text-[58px] lg:leading-[1.02]"
                style={DISPLAY_FONT}
              >
                The calendar prices itself.
              </h1>
              <p className="mt-5 max-w-[520px] text-base text-zinc-400 sm:text-lg">
                Pickup and drop-off appointments move with demand. Click any date on the live
                grid and watch slots, surge fees, and the nearest open alternative update in
                place.
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                {CAPACITY} slots per day · {WINDOW_LABEL}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Live window
                </p>
                <div
                  role="group"
                  aria-label="Appointment type"
                  className="inline-flex rounded-full border border-zinc-800 bg-zinc-900 p-0.5 text-xs"
                >
                  {(["pickup", "dropoff"] as ApptType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setApptType(type)}
                      aria-pressed={apptType === type}
                      className={`rounded-full px-3 py-2 font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                        apptType === type
                          ? "bg-amber-500"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                      style={apptType === type ? { color: INK } : undefined}
                    >
                      {type === "pickup" ? "Pickup" : "Drop-off"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <CalendarGrid
                  selectedIndex={selectedIndex}
                  onSelect={handleSelect}
                  alternateIndex={alternateIndex}
                />
              </div>

              <div className="mt-5 border-t border-zinc-800 pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {formatDateLong(selectedDay)}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                      <TierIcon tier={selectedDay.tier} className="h-3.5 w-3.5" />
                      <span
                        className={
                          selectedDay.tier === "standard"
                            ? "text-zinc-300"
                            : "font-semibold text-amber-300"
                        }
                      >
                        {TIER_LABEL[selectedDay.tier]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {selectedDay.remaining} of {CAPACITY} slots left
                      </span>
                    </p>
                    {isFull && (
                      <p className="mt-2 max-w-[260px] text-xs text-zinc-400">
                        Nearest fully open date:{" "}
                        <span className="font-semibold text-white">
                          {formatDateLabel(alternateDay)}
                        </span>{" "}
                        — {TIER_LABEL[alternateDay.tier]}.
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    {!isFull ? (
                      <>
                        <p className="text-2xl font-extrabold tabular-nums text-white">
                          ${price}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {TIER_FEE_NOTE[selectedDay.tier]}
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                        No slots left
                      </p>
                    )}
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={handleCtaClick}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="mt-4 w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  style={{ color: INK }}
                >
                  {ctaLabel}
                </motion.button>
                <p
                  aria-live="polite"
                  className="mt-2 flex min-h-[1rem] items-center gap-1.5 text-xs text-amber-300"
                >
                  {confirmationText && (
                    <>
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      {confirmationText}
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT PREVIEW — listings currently moving through intake. */}
      <section id="preview" className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex items-baseline gap-3">
              <span className="text-xs font-semibold tracking-[0.12em] text-zinc-400" style={DISPLAY_FONT}>
                01
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
                Queued for intake
              </p>
            </div>
            <h2
              className="mt-3 max-w-[640px] text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={DISPLAY_FONT}
            >
              What&apos;s moving through the dock right now
            </h2>
            <p className="mt-3 max-w-[480px] text-base text-zinc-400">
              Every listing below passed through a scheduled{" "}
              {apptType === "pickup" ? "courier pickup" : "counter drop-off"} appointment and
              was graded within hours of arrival.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {LISTINGS.map((item, i) => (
              <Reveal key={item.id} delay={i * 70}>
                <ListingCard item={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. VALUE SPLIT — how the clicked date turns into the fee shown above. */}
      <section id="value" className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <Reveal>
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-semibold tracking-[0.12em] text-zinc-400" style={DISPLAY_FONT}>
                  02
                </span>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
                  How the fee is set
                </p>
              </div>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                style={DISPLAY_FONT}
              >
                Demand sets the fee, not a calendar guess
              </h2>
              <p className="mt-4 max-w-[480px] text-base text-zinc-400">
                Every date starts with {CAPACITY} intake slots. As the day fills up, the fee
                steps up with it — standard rate while slots are plentiful, a demand fee once
                they get scarce, and a wider surge once only a few remain.
              </p>
              <ul className="mt-6 space-y-3">
                {tierOrder.map((tier) => (
                  <li key={tier}>
                    <button
                      type="button"
                      onClick={() => jumpToFirstOfTier(tier)}
                      className="flex w-full items-center gap-3 rounded-lg border border-zinc-800 p-3 text-left transition-colors duration-200 hover:border-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      <TierIcon tier={tier} className="h-4 w-4 shrink-0" />
                      <span className="flex-1 text-sm font-semibold text-white">
                        {TIER_LABEL[tier]}
                      </span>
                      <span className="text-xs text-zinc-400">{TIER_FEE_NOTE[tier]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={80}>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Live breakdown · {formatDateLabel(selectedDay)}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full w-full origin-left rounded-full bg-amber-500 transition-transform duration-300"
                    style={{ transform: `scaleX(${selectedDay.remaining / CAPACITY})` }}
                  />
                </div>
                <p className="mt-1.5 text-xs tabular-nums text-zinc-400">
                  {selectedDay.remaining} of {CAPACITY} slots still open
                </p>

                <dl className="mt-5 space-y-2.5 border-t border-zinc-800 pt-4 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">{APPT_LABEL[apptType]} base fee</dt>
                    <dd className="tabular-nums text-white">
                      ${priceFor(apptType, "standard")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">Demand adjustment ({TIER_LABEL[selectedDay.tier]})</dt>
                    <dd className="tabular-nums text-white">
                      {isFull ? "—" : demandFee > 0 ? `+$${demandFee}` : "+$0"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-zinc-800 pt-2.5 text-base font-semibold">
                    <dt className="text-white">Total</dt>
                    <dd className="tabular-nums text-amber-300">
                      {isFull ? "Unavailable" : `$${price}`}
                    </dd>
                  </div>
                </dl>

                {isFull && (
                  <button
                    type="button"
                    onClick={() => handleSelect(alternateIndex)}
                    className="mt-4 w-full rounded-lg border border-amber-300/60 px-4 py-2.5 text-sm font-semibold text-amber-300 transition-colors duration-200 hover:bg-amber-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    Jump to {formatDateLabel(alternateDay)} instead
                  </button>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. SOCIAL PROOF */}
      <section id="proof" className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex items-baseline gap-3">
              <span className="text-xs font-semibold tracking-[0.12em] text-zinc-400" style={DISPLAY_FONT}>
                03
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
                From the intake desk
              </p>
            </div>
            <h2
              className="mt-3 max-w-[560px] text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={DISPLAY_FONT}
            >
              Word gets around once the grid fills in
            </h2>
            <p className="mt-4 max-w-[480px] text-base text-zinc-400">
              <span className="font-semibold tabular-nums text-white">{TOTAL_BOOKED}</span>{" "}
              intake slots are already claimed across the next 30 days —{" "}
              <span className="tabular-nums text-white">{FULLY_BOOKED_COUNT}</span> dates are
              sold out completely, <span className="tabular-nums text-white">{FULLY_OPEN_COUNT}</span>{" "}
              are still wide open. Here&apos;s who got there first.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {REVIEWS.map((review, i) => (
              <Reveal key={review.id} delay={i * 70}>
                <figure className="h-full rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
                  <Quote aria-hidden="true" className="h-4 w-4 text-amber-300" />
                  <blockquote className="mt-3 text-sm text-zinc-300">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 border-t border-zinc-800 pt-3">
                    <p className="text-sm font-semibold text-white">{review.name}</p>
                    <p className="text-xs text-zinc-400">{review.context}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CLOSING CTA — quotes the same selected-date numbers as the hero. */}
      <section id="book" className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <div className="flex items-baseline justify-center gap-3">
              <span className="text-xs font-semibold tracking-[0.12em] text-zinc-400" style={DISPLAY_FONT}>
                04
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-300">
                Ready when you are
              </p>
            </div>
            <h2
              className="mt-4 text-[clamp(24px,6.5vw,32px)] font-extrabold leading-[1.1] tracking-tight text-white lg:text-[38px]"
              style={DISPLAY_FONT}
            >
              {closingHeadline}
            </h2>
            <p className="mt-3 text-sm text-zinc-400">
              Same grid, same math — change the date above and this updates with it.
            </p>

            <motion.button
              type="button"
              onClick={handleCtaClick}
              whileTap={{ scale: 0.97 }}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="mx-auto mt-6 block w-full max-w-sm rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              style={{ color: INK }}
            >
              {ctaLabel}
            </motion.button>
            <p
              aria-live="polite"
              className="mt-2 flex min-h-[1rem] items-center justify-center gap-1.5 text-xs text-amber-300"
            >
              {confirmationText && (
                <>
                  <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  {confirmationText}
                </>
              )}
            </p>

            <a
              href="#hero"
              className="mt-6 inline-flex items-center gap-1.5 rounded-md px-2 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400 transition-colors duration-200 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
              Change the date
            </a>
          </Reveal>
        </div>
      </section>
      </main>

      <footer className="border-t border-zinc-900 px-4 py-8 text-center text-xs text-zinc-400 sm:px-6 lg:px-8">
        repick dock · intake scheduling runs on a fixed 30-day window, recomputed on every click.
      </footer>
    </div>
  );
}

function ListingCard({ item }: { item: Listing }) {
  const discountPct = Math.round((1 - item.priceAfter / item.priceBefore) * 100);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 transition-colors duration-200 hover:border-amber-300/40"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900">
        <Image
          src={`https://images.unsplash.com/photo-${item.photoId}?q=80&w=800&auto=format&fit=crop`}
          alt={item.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
          {item.grade}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
          <ShieldCheck aria-hidden="true" className="h-3 w-3 text-amber-300" />
          Verified seller
        </span>
      </div>
      <h3 className="mt-3 text-base font-semibold text-white">{item.title}</h3>
      <p className="mt-1 text-xs text-zinc-400">{item.matchReason}</p>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-lg font-extrabold tabular-nums text-white">${item.priceAfter}</span>
        <span className="text-xs tabular-nums text-zinc-400 line-through">
          ${item.priceBefore}
        </span>
        <span className="text-xs font-semibold tabular-nums text-amber-300">
          -{discountPct}%
        </span>
      </div>
      <p className="mt-3 text-[11px] text-zinc-400">
        Queued {item.queuedFor} · {APPT_LABEL[item.apptType]}
      </p>
    </motion.div>
  );
}
