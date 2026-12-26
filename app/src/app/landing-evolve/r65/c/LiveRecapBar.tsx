"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ACCENT, FOCUS, useMounted } from "./ui";

/**
 * Scroll-triggered interaction (distinct from the per-section reveal fades): once the visitor
 * scrolls past the hero, a small fixed pill keeps the live overlap count in view and links back
 * to the hero's device — so the number that matters stays legible while reading the rest of the
 * page, instead of only existing in a device you've already scrolled away from. This is
 * comprehension-serving, not decorative: it carries real, currently-true data and a real
 * destination, and disappears again near the top where the real diagram is already visible.
 *
 * transform/opacity only for the appearance transition; a reduced-motion visitor still gets the
 * bar (it is functional, not an effect), just without the transition itself.
 */
export function LiveRecapBar({ overlapCount }: { overlapCount: number }) {
  const [pastHero, setPastHero] = useState(false);
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let frame = 0;
    function onScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setPastHero(window.scrollY > 560);
        frame = 0;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const visible = mounted && pastHero;

  return (
    <a
      href="#top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4 py-2 text-[12px] font-semibold text-[#18181B] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${FOCUS} ${
        reduceMotion ? "" : "transition-[opacity,transform] duration-300"
      } ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full" style={{ backgroundColor: ACCENT }} />
      Shared right now: <span className="tabular-nums" style={{ color: ACCENT }}>{overlapCount}</span>
      <span className="text-[#52525B]">· back to the circles</span>
    </a>
  );
}
