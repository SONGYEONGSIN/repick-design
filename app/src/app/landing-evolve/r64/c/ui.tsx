"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

// -------------------------------------------------------------------------------------------
// Palette. Default canon accent, unchanged -- #6E56CF -- so the contrast arithmetic is the one
// already recorded in vault/00-principles/design-principles.md rather than a fresh computation:
//
//   #6E56CF (ACCENT_BASE) vs #0B0B0F (BG)     -> 3.73:1  large text / fills / borders / bars only
//                                                          (clears 3:1, misses body-size AA 4.5:1)
//   #B6A6F0 (ACCENT_TINT) vs #0B0B0F (BG)     -> 9.1:1   small text, icons, focus rings
//   #FFFFFF on #6E56CF fill                   -> 5.39:1  small text on an accent-filled background
//   #0B0B0F (INK) on #6E56CF fill             -> 3.64:1  large text (>=24px/19px bold) or non-text
//                                                          fills only on an accent-filled background
export const BG = "#0B0B0F";
export const PANEL = "#13121A";
export const ACCENT_BASE = "#6E56CF";
export const ACCENT_TINT = "#B6A6F0";
export const INK = "#0B0B0F";

// A single ring color for the whole page, always the AA-small-text-safe tint -- never the base
// hex at this size. Never preceded by an `outline-none` utility: this Tailwind v4 setup has
// `outline-none` set `--tw-outline-style: none`, which cancels a later `focus-visible:outline-*`
// utility even with both classes present on the same element, so this page never pairs the two.
export const FOCUS = `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[${ACCENT_TINT}]`;

// Display face: --font-display-mono, Latin headline text only -- a ticker/auction-clock register
// that fits a page whose subject is a price-and-bidder readout. Body copy and all non-headline
// text stay on Pretendard. The three rendered weights across the whole route are 400 (body), 600
// (UI: eyebrows, labels, buttons, badges), 800 (display headings only) -- no font-medium, no
// font-bold anywhere.
export const DISPLAY = { fontFamily: "var(--font-display-mono)" } as const;

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Body measure, computed rather than guessed, per the house constant: chars_per_line =
// container_px / (0.44 * font_px). `ch` is deliberately not used -- it measures the "0" glyph,
// ~35% wider than this average, so a `62ch` box would actually run ~84 characters.
//   16px: target ~70 chars with slack -> 70 * 0.44 * 16 = 492.8  -> 480px (~68 chars/line)
//   14px: target ~70 chars with slack -> 70 * 0.44 * 14 = 431.2  -> 430px (~70 chars/line)
export const BODY_16 = "max-w-[480px] text-[16px] font-normal leading-[1.6] text-zinc-300";
export const BODY_14 = "max-w-[430px] text-[14px] font-normal leading-[1.6] text-zinc-300";

export const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-white focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold focus-visible:text-[#0B0B0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Mount-gated hydration check, same pattern as the rest of the catalog: `useReducedMotion()`
 * alone returns falsy during SSR regardless of the real preference, so a `motion.div` wired in
 * directly would ship literal `opacity:0` to no-JS or slow-hydration visitors.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Scroll-reveal wrapper. The server render (and the first client render, before mount settles,
 * and any reduced-motion visitor) always shows a plain, fully visible div -- content is in the
 * DOM and visible as the baseline, with the reveal layered on top as progressive enhancement.
 */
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
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className={EYEBROW} style={{ color: ACCENT_TINT }}>
      {children}
    </p>
  );
}

export function SectionFolio({ n }: { n: string }) {
  // Decorative ghost numeral, never real text -- but still held to the >=3:1 non-text floor
  // against #0B0B0F even under aria-hidden. zinc-600 (#52525b) measures 2.54:1 here and fails;
  // zinc-500 (#71717a) clears it at ~4.1:1, so that is the floor used below.
  return (
    <span
      aria-hidden="true"
      className="select-none text-[clamp(1.4rem,2.4vw,1.8rem)] font-extrabold leading-none tracking-[0.06em] text-zinc-500"
      style={DISPLAY}
    >
      {n}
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
      style={{ backgroundColor: ACCENT_BASE }}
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
      className={`inline-flex items-center gap-2 rounded-full border border-zinc-700 px-5 py-2.5 text-[13px] font-semibold text-zinc-200 transition-colors hover:border-zinc-500 ${FOCUS}`}
    >
      {children}
    </a>
  );
}
