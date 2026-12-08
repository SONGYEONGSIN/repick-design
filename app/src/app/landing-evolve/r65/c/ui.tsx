"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

// -------------------------------------------------------------------------------------------
// Palette — light canvas, rose accent. Computed with the real WCAG relative-luminance formula
// (not eyeballed); the numbers below are reproduced in the concept file's "브리프에 없던 것"
// section with the arithmetic shown.
//
//   BG #FFFFFF, INK #18181B
//   ACCENT      #BE123C  vs BG #FFFFFF  -> 6.28:1  text, icons, borders, focus ring, white-on-fill
//   ACCENT_FILL #E11D48  vs BG #FFFFFF  -> 4.70:1  large fills only (bars, selected-chip fill,
//                                                    the Venn overlap region) — not small text
//   WHITE on ACCENT (#BE123C) fill       -> 6.28:1  badge / button text on an accent-filled bg
//   ACCENT on ACCENT_SOFT (#FFE4E6) wash -> 5.24:1  accent-colored text/icon on the soft chip wash
//   MUTED  #71717A on BG (near-white)    -> 4.84:1  secondary text floor on a near-white surface
//   MUTED_TINT #52525B on tinted panels  -> ~7.0:1  secondary text floor on zinc-100-class panels
export const BG = "#FFFFFF";
export const PANEL = "#FAFAFA";
export const PANEL_TINT = "#F4F4F5";
export const INK = "#18181B";
export const BODY_INK = "#3F3F46";
export const MUTED = "#71717A";
export const MUTED_TINT = "#52525B";
export const ACCENT = "#BE123C";
export const ACCENT_FILL = "#E11D48";
export const ACCENT_SOFT = "#FFE4E6";
export const BORDER = "#E4E4E7";

// Never preceded by `outline-none` anywhere on this route — this Tailwind v4 setup lets an
// earlier `outline-none` cancel a later `focus-visible:outline-*` via the `--tw-outline-style`
// chain even on the same element, so this page never pairs the two. One real, visible
// outline change for every focusable element instead of relying on `ring-*` utilities alone.
export const FOCUS = `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[${ACCENT}]`;

// Display face: --font-display-grotesk, large Latin headline text only, via inline style (the
// `font-[var(--font-display-grotesk)]` bracket form compiles to a font-weight utility in this
// repo's Tailwind v4 build, not font-family — confirmed by reading the compiled CSS of earlier
// candidates in this catalog). Body and every non-headline string stay on --font-sans.
export const DISPLAY = { fontFamily: "var(--font-display-grotesk)" } as const;

// Exactly three rendered font weights across the whole route: 400 (body paragraphs, the
// Tailwind preflight default), 600 (eyebrows, captions, labels, buttons, badges — every
// `font-semibold` on the page), and 800 (headings, the stat numerals — every `font-extrabold`).
// No `font-medium` (500) and no `font-bold` (700) appear anywhere in this candidate's files.
export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Body measure, computed rather than guessed: chars_per_line = container_px / (0.44 * font_px).
// `ch` is deliberately not used (see concept file for why it overshoots in this Pretendard stack).
//   16px body: target ~70 chars -> 70 * 0.44 * 16 = 492.8px -> 480px container (~68 chars/line)
//   14px caption: target ~70 chars -> 70 * 0.44 * 14 = 431.2px -> 430px container (~70 chars/line)
export const BODY_16 = "max-w-[480px] text-[16px] font-normal leading-[1.6] text-[#3F3F46]";
export const BODY_14 = "max-w-[430px] text-[14px] font-normal leading-[1.6] text-[#3F3F46]";

export const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-[#18181B] focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Mount-gated hydration check — `useReducedMotion()` alone returns falsy during SSR regardless
 *  of the real preference, so a `motion.div` wired in directly would ship literal `opacity:0` to
 *  no-JS or slow-hydration visitors. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

/** Scroll-reveal wrapper. Server render, the first client render before mount settles, and any
 *  reduced-motion visitor all get a plain, fully visible div — content is in the DOM and visible
 *  as the baseline, with the reveal layered on top as progressive enhancement only. Animates
 *  opacity/transform only. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();

  if (!mounted || reduceMotion) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={revealVariants}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className={EYEBROW} style={{ color: ACCENT }}>
      {children}
    </p>
  );
}

/** Small corner folio index (e.g. "02 / 05") rather than a giant faint ghost numeral — the ghost-
 *  numeral pattern has a known contrast trap at large sizes even under aria-hidden, so this page
 *  skips it entirely in favor of a folio that's small enough to never trip the 24px "large text"
 *  threshold, rendered at a floor that already clears 4.5:1 body-text contrast. */
export function Folio({ n, total }: { n: string; total: string }) {
  return (
    <span aria-hidden="true" className="select-none text-[11px] font-semibold tabular-nums tracking-[0.12em] text-[#71717A]">
      {n} / {total}
    </span>
  );
}

export function PrimaryButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold text-white transition-colors ${FOCUS} ${className}`}
      style={{ backgroundColor: ACCENT }}
    >
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" strokeWidth={2.5} />
    </a>
  );
}

export function SecondaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full border border-[#D4D4D8] px-5 py-2.5 text-[13px] font-semibold text-[#27272A] transition-colors hover:border-[#A1A1AA] ${FOCUS}`}
    >
      {children}
    </a>
  );
}
