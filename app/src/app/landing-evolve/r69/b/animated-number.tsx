"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";

// Standalone framer-motion `animate()` tweens a plain number (not a DOM transform), so it is not
// covered by the app-wide <MotionConfig reducedMotion="user"> wrapper — that only gates
// transform/opacity on <motion.*> components. This hook reads the media query itself and snaps
// straight to the target value for users who prefer reduced motion, instead of tweening.
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

// Counts between the previous and next value whenever `value` changes (e.g. the buy-new / buy-it-
// here toggle flips). Renders `value` on first paint identically on server and client — the tween
// only starts after mount, inside the effect — so there is no hydration mismatch.
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const from = previous.current;
    const to = value;
    previous.current = to;
    if (from === to) return;

    if (reducedMotion) {
      setDisplay(to);
      return;
    }

    const controls = animate(from, to, {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value, reducedMotion]);

  const rounded = Math.round(display);
  const text = format ? format(rounded) : String(rounded);

  return <span className={className}>{text}</span>;
}
