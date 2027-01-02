import { useEffect, useRef, type RefObject } from "react";

// Shared tiny style tokens so every interactive element in this route paints the same
// focus-visible affordance. Ring-based (not outline-*) so there is no "outline-none placed
// before a later focus-visible:outline-*" ordering hazard, and the color is explicit so the
// ring never resolves to Tailwind v4's transparent default.
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:ring-lime-600";

export const CARD = "rounded-xl border border-zinc-200 bg-white shadow-sm";

// Closes a popover (dropdown / menu) on an outside pointer press or Escape. Every small
// popover in this route (workspace switcher, account menus, notifications) uses this instead
// of duplicating the same two listeners, and each stays non-trapping — Tab can still leave it
// the normal way, which is intentional for a lightweight popover (unlike the command palette).
export function useDismiss<T extends HTMLElement>(open: boolean, onDismiss: () => void): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) onDismiss();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onDismiss();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onDismiss]);
  return ref;
}
