"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate } from "framer-motion";

// Standalone framer-motion `animate()` tweens a plain number (not a DOM transform), so it is not
// covered by the app-wide <MotionConfig reducedMotion="user"> wrapper — that only gates
// transform/opacity on <motion.*> components. This reads the media query itself via
// useSyncExternalStore (the React-recommended way to subscribe to an external browser API without
// an Effect) so the current preference is available synchronously during render.
function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getReducedMotionServerSnapshot() {
  return false;
}
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

// Counts between the previous and next value whenever `value` changes (e.g. the buy-new / buy-it-
// here toggle flips). Renders `value` identically on server and first client paint — the tween only
// starts after mount, inside the Effect — so there is no hydration mismatch.
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  // Tracks `value` purely to detect a change during render — React's documented pattern for
  // syncing state to a changed prop without an Effect (see "You might not need an Effect").
  const [snappedValue, setSnappedValue] = useState(value);
  const animatedFrom = useRef(value);

  if (reducedMotion && value !== snappedValue) {
    setSnappedValue(value);
    setDisplay(value);
  }

  useEffect(() => {
    const to = value;
    if (reducedMotion) {
      animatedFrom.current = to;
      return;
    }
    const from = animatedFrom.current;
    animatedFrom.current = to;
    if (from === to) return;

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
