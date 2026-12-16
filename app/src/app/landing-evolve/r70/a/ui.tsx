"use client";

import { useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import RevealWipe from "./RevealWipe";
import {
  PRODUCTS,
  SORTS,
  TESTIMONIALS,
  HERO_ITEM,
  DEFAULT_REVEAL,
  confidenceAt,
  priceAt,
  gradeAt,
  sortProducts,
  dollars,
  cx,
  focusRing,
  eyebrow,
  caption,
  statTrack,
  EASE,
  VIEWPORT,
  type Product,
} from "./data";

const CTA_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#c81840] " +
  focusRing;

const CTA_GHOST =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/30 " +
  focusRing;

const NAV_LINK =
  "rounded-sm text-sm font-normal text-[#A1A1AA] transition-colors duration-150 hover:text-white " +
  focusRing;

function fadeUp(reduced: boolean | null): Variants {
  return {
    hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
  };
}

function staggerParent(reduced: boolean | null): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : 0.08, delayChildren: 0.02 } },
  };
}

function unsplash(id: string, w = 640) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
}

export default function LandingClient() {
  const reduced = useReducedMotion();
  const [reveal, setReveal] = useState(DEFAULT_REVEAL);
  const [sortMode, setSortMode] = useState<"match" | "price" | "grade">("match");
  const sortRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const formId = useId();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  const confidence = confidenceAt(reveal);
  const price = priceAt(reveal);
  const grade = gradeAt(reveal);
  const products = useMemo(() => sortProducts(PRODUCTS, sortMode), [sortMode]);

  const onSortKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % SORTS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + SORTS.length) % SORTS.length;
    else return;
    e.preventDefault();
    setSortMode(SORTS[next].id);
    sortRefs.current[next]?.focus();
  };

  const onSubmitEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      setFormError("Enter an email address so we have somewhere to send the listing.");
      return;
    }
    setFormError("");
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#0B0B0F] text-white antialiased">
      {/* nav */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0F]/85 backdrop-blur-md">
        <nav className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-5 py-4 sm:px-8">
          <a href="#top" className={cx("rounded-sm text-base font-extrabold tracking-[-0.02em] text-white", focusRing)}>
            repick
          </a>
          <div className="hidden items-center gap-7 sm:flex">
            <a href="#frame" className={NAV_LINK}>True Frame</a>
            <a href="#preview" className={NAV_LINK}>Inspected stock</a>
            <a href="#proof" className={NAV_LINK}>Buyers</a>
          </div>
          <a href="#cta" className={CTA_PRIMARY}>
            Start a drag
          </a>
        </nav>
      </header>

      {/* ============ HERO (device + proof live in this section's own JSX) ============ */}
      {/*
        Three siblings, not two: on the <lg single column the device+proof
        block must render right after the headline so it clears the fold —
        not after the subhead/CTA/stats too, which pushed it well past 844px
        in testing. `order` sequences them on mobile; at lg+ explicit
        grid-column/row placement rebuilds the original two-column reading
        (headline over subhead+CTA on the left, device spanning both rows on
        the right), so the desktop composition is unchanged.
      */}
      <section id="top" className="mx-auto w-full max-w-[1120px] px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-8">
          {/* headline block */}
          <motion.div
            variants={staggerParent(reduced)}
            initial="hidden"
            animate="show"
            className="order-1 lg:order-none lg:[grid-column:1/7] lg:[grid-row:1/2]"
          >
            <motion.p variants={fadeUp(reduced)} className={cx(eyebrow, "text-[#FDA4AF]")}>
              True Frame · live inspection
            </motion.p>

            <motion.h1
              variants={fadeUp(reduced)}
              className="mt-5 font-[family-name:var(--font-display-wide)] font-extrabold leading-[1.04] tracking-[-0.02em] text-white break-keep text-[clamp(1.9rem,8.6vw,2.9rem)] lg:text-[clamp(2.5rem,3.6vw,3.5rem)]"
            >
              Listings flatter.
              <br />
              Our camera doesn&apos;t.
            </motion.h1>
          </motion.div>

          {/* device + live proof card — the thing this page is actually arguing */}
          <motion.div
            id="frame"
            variants={fadeUp(reduced)}
            initial="hidden"
            animate="show"
            className="order-2 lg:order-none lg:[grid-column:7/13] lg:[grid-row:1/3]"
          >
            <RevealWipe value={reveal} onChange={setReveal} />

            <div className="mt-5 rounded-2xl border border-white/10 bg-[#131318] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={cx(caption, "text-[#A1A1AA]")}>{grade.label}</p>
                  <p className="mt-1 max-w-[20rem] text-sm leading-[1.6] text-white">{grade.detail}</p>
                </div>
                <p className={cx(statTrack, "shrink-0 text-3xl font-extrabold text-white")}>
                  {dollars(price)}
                </p>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                  <span>Inspection confidence</span>
                  <span className={statTrack}>{confidence}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#E11D48]"
                    style={{ width: `${confidence}%` }}
                  />
                </div>
              </div>

              <p className="mt-4 text-xs leading-[1.6] text-[#A1A1AA]">
                {HERO_ITEM.name} · listed at {dollars(HERO_ITEM.sellerPrice)}, repick&apos;s floor
                once fully inspected is {dollars(HERO_ITEM.verifiedPrice)}.
              </p>
            </div>
          </motion.div>

          {/* subhead, CTA, stats — same Hero section, just sequenced after the device on mobile */}
          <motion.div
            variants={staggerParent(reduced)}
            initial="hidden"
            animate="show"
            className="order-3 lg:order-none lg:[grid-column:1/7] lg:[grid-row:2/3]"
          >
            <motion.p
              variants={fadeUp(reduced)}
              className="max-w-[30rem] text-base leading-[1.6] text-[#A1A1AA]"
            >
              Drag the frame above from the seller&apos;s photo toward repick&apos;s
              own inspection shot of the same camera. The grade and the
              price move with it, in real time, because they&apos;re read off
              whatever the lens actually shows.
            </motion.p>

            <motion.div variants={fadeUp(reduced)} className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href="#preview" className={CTA_PRIMARY}>
                See today&apos;s inspections
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              </a>
              <span className="text-xs text-[#A1A1AA]">
                No account needed · full teardown on every listing
              </span>
            </motion.div>

            <motion.dl
              variants={fadeUp(reduced)}
              className="mt-9 hidden max-w-[30rem] grid-cols-3 gap-6 border-t border-white/10 pt-6 lg:grid"
            >
              <div>
                <dt className={cx(caption, "text-[#A1A1AA]")}>Listings re-shot</dt>
                <dd className={cx(statTrack, "mt-1 text-2xl font-extrabold text-white")}>1,942</dd>
              </div>
              <div>
                <dt className={cx(caption, "text-[#A1A1AA]")}>Avg. grade drop</dt>
                <dd className={cx(statTrack, "mt-1 text-2xl font-extrabold text-white")}>1.3 steps</dd>
              </div>
              <div>
                <dt className={cx(caption, "text-[#A1A1AA]")}>Returns filed</dt>
                <dd className={cx(statTrack, "mt-1 text-2xl font-extrabold text-white")}>0.4%</dd>
              </div>
            </motion.dl>
          </motion.div>
        </div>
      </section>

      {/* ============ PRODUCT PREVIEW ============ */}
      <section id="preview" className="border-t border-white/10 py-24 sm:py-28">
        <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={cx(eyebrow, "text-[#FDA4AF]")}>Inspected stock</p>
              <h2 className="mt-3 max-w-xl font-extrabold leading-[1.1] tracking-[-0.02em] text-white text-[clamp(1.7rem,4.6vw,2.3rem)]">
                Four items, re-photographed this week.
              </h2>
            </div>

            <div role="tablist" aria-label="Sort inspected stock" className="flex gap-2">
              {SORTS.map((s, idx) => {
                const active = sortMode === s.id;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      sortRefs.current[idx] = el;
                    }}
                    role="tab"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setSortMode(s.id)}
                    onKeyDown={(e) => onSortKeyDown(e, idx)}
                    className={cx(
                      "rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150",
                      active
                        ? "border-[#E11D48] bg-[#E11D48] text-white"
                        : "border-white/15 text-[#A1A1AA] hover:border-white/30 hover:text-white",
                      focusRing,
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.ul
            variants={staggerParent(reduced)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {products.map((p) => (
              <ProductCard key={p.id} product={p} variants={fadeUp(reduced)} />
            ))}
          </motion.ul>
        </div>
      </section>

      {/* ============ VALUE, IN 3 PARTS ============ */}
      <section className="relative overflow-hidden border-t border-white/10 py-24 sm:py-28">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 top-6 select-none font-[family-name:var(--font-display-wide)] text-[9rem] font-extrabold leading-none text-white/40 sm:text-[13rem]"
        >
          03
        </span>
        <div className="relative mx-auto w-full max-w-[1120px] px-5 sm:px-8">
          <p className={cx(eyebrow, "text-[#FDA4AF]")}>How the price gets there</p>
          <h2 className="mt-3 max-w-2xl font-extrabold leading-[1.1] tracking-[-0.02em] text-white text-[clamp(1.7rem,4.6vw,2.3rem)]">
            The frame does three things at once.
          </h2>

          <motion.div
            variants={staggerParent(reduced)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-8"
          >
            <motion.div variants={fadeUp(reduced)}>
              <ShieldCheck className="h-5 w-5 text-[#FDA4AF]" strokeWidth={2} aria-hidden />
              <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-white">
                We shoot what they skip
              </h3>
              <p className="mt-2 max-w-[22rem] text-[15px] leading-[1.6] text-[#A1A1AA]">
                Our inspectors photograph the base plate, the hot shoe, the
                glass under raking light — the spots a seller&apos;s listing photo
                is cropped to avoid.
              </p>
            </motion.div>

            <motion.div variants={fadeUp(reduced)}>
              <BadgeCheck className="h-5 w-5 text-[#FDA4AF]" strokeWidth={2} aria-hidden />
              <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-white">
                Grade moves with the evidence
              </h3>
              <p className="mt-2 max-w-[22rem] text-[15px] leading-[1.6] text-[#A1A1AA]">
                The grade shown is read off the inspection photo set, not the
                seller&apos;s own description. Drag far enough and watch it step
                down a notch, live.
              </p>
            </motion.div>

            <motion.div variants={fadeUp(reduced)}>
              <Sparkles className="h-5 w-5 text-[#FDA4AF]" strokeWidth={2} aria-hidden />
              <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-white">
                Price already reflects it
              </h3>
              <p className="mt-2 max-w-[22rem] text-[15px] leading-[1.6] text-[#A1A1AA]">
                Right now, at {confidence}% confidence, the Meridian III above
                is priced at {dollars(price)} — not the {dollars(HERO_ITEM.sellerPrice)}{" "}
                the listing opened at.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ============ SOCIAL PROOF ============ */}
      <section id="proof" className="border-t border-white/10 py-24 sm:py-28">
        <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
          <p className={cx(eyebrow, "text-[#FDA4AF]")}>Buyers, after the drag</p>
          <h2 className="mt-3 max-w-xl font-extrabold leading-[1.1] tracking-[-0.02em] text-white text-[clamp(1.7rem,4.6vw,2.3rem)]">
            What changed once they saw the second photo.
          </h2>

          <motion.ul
            variants={staggerParent(reduced)}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            {TESTIMONIALS.map((t) => (
              <motion.li
                key={t.id}
                variants={fadeUp(reduced)}
                className="rounded-2xl border border-white/10 bg-[#131318] p-6"
              >
                <blockquote className="text-[15px] leading-[1.6] text-white">
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10">
                    <Image
                      src={unsplash(t.avatar, 80)}
                      alt={`Portrait of ${t.name}`}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{t.name}</span>
                    <span className="block text-xs text-[#A1A1AA]">{t.detail}</span>
                  </span>
                </figcaption>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* ============ CLOSING CTA ============ */}
      <section id="cta" className="border-t border-white/10 py-24 sm:py-28">
        <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className={cx(eyebrow, "text-[#FDA4AF]")}>Right now, live</p>
              <h2 className="mt-3 font-extrabold leading-[1.08] tracking-[-0.02em] text-white text-[clamp(1.9rem,5.6vw,2.7rem)]">
                The frame above is sitting at {confidence}% confidence —
                that puts this Meridian III at {dollars(price)}.
              </h2>
              <p className="mt-5 max-w-[30rem] text-base leading-[1.6] text-[#A1A1AA]">
                Drag it the rest of the way and the price will keep moving
                with it. Nothing on this page is a screenshot of a number —
                it&apos;s the same {confidence}% reading from the top of the page.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#top" className={CTA_PRIMARY}>
                  Finish the drag
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                </a>
                <a href="#preview" className={CTA_GHOST}>
                  Browse inspected stock
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#131318] p-6">
                <h3 className="text-base font-extrabold tracking-[-0.02em] text-white">
                  Get the next inspection first
                </h3>
                <p className="mt-2 text-sm leading-[1.6] text-[#A1A1AA]">
                  One email when a new body or lens clears inspection. No
                  spam, no seller listings — only the graded version.
                </p>

                {submitted ? (
                  <p
                    role="status"
                    className="mt-5 rounded-lg border border-[#E11D48]/40 bg-[#E11D48]/10 px-4 py-3 text-sm text-white"
                  >
                    You&apos;re on the list — next inspection lands in your inbox.
                  </p>
                ) : (
                  <form onSubmit={onSubmitEmail} className="mt-5" noValidate>
                    <label htmlFor={`${formId}-email`} className="sr-only">
                      Email address
                    </label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        id={`${formId}-email`}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        aria-invalid={formError ? true : undefined}
                        aria-describedby={formError ? `${formId}-error` : undefined}
                        className={cx(
                          "min-w-0 flex-1 rounded-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white placeholder:text-[#71717A]",
                          focusRing,
                        )}
                      />
                      <button type="submit" className={CTA_PRIMARY}>
                        Notify me
                      </button>
                    </div>
                    {formError ? (
                      <p id={`${formId}-error`} className="mt-2 text-xs text-[#FDA4AF]">
                        {formError}
                      </p>
                    ) : null}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-5 text-xs text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>repick</span>
          <span>Every grade shown is read off an inspection photo, not a seller&apos;s description.</span>
        </div>
      </footer>
    </main>
  );
}

function ProductCard({ product, variants }: { product: Product; variants: Variants }) {
  const discount = Math.round(
    ((product.sellerPrice - product.verifiedPrice) / product.sellerPrice) * 100,
  );
  return (
    <motion.li
      variants={variants}
      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#131318]"
    >
      <div className="relative aspect-[4/3] w-full bg-[#1A1A20]">
        <Image
          src={unsplash(product.photo)}
          alt={product.alt}
          fill
          sizes="(min-width: 1024px) 260px, 45vw"
          className="object-cover"
        />
      </div>

      {/* badges sit in their own row below the photo, never over it */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 px-4 py-3 text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
        <span className="inline-flex items-center gap-1 text-[#FDA4AF]">
          <Sparkles className="h-3 w-3" aria-hidden /> {product.match}% match
        </span>
        <span>{product.grade}</span>
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3 w-3" aria-hidden /> Verified
        </span>
        <span>−{discount}%</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <div>
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
            {product.kind}
          </p>
          <h3 className="mt-1 text-sm font-extrabold tracking-[-0.01em] text-white">
            {product.name}
          </h3>
        </div>

        <ul className="flex flex-col gap-1.5">
          {product.reasons.map((r) => (
            <li key={r} className="flex items-start gap-1.5 text-xs leading-[1.5] text-[#A1A1AA]">
              <span aria-hidden className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-[#FDA4AF]" />
              {r}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-baseline justify-between pt-2">
          <span className="text-xs text-[#71717A] line-through">{dollars(product.sellerPrice)}</span>
          <span className={cx(statTrack, "text-lg font-extrabold text-white")}>
            {dollars(product.verifiedPrice)}
          </span>
        </div>
      </div>
    </motion.li>
  );
}
