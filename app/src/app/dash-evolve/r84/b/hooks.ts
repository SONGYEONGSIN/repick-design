"use client";

import { useEffect, useRef, type RefObject } from "react";

// Note: this page's only entrance effect (the command palette's open transition) is done with
// a plain CSS keyframe gated by Tailwind's `motion-safe:` variant, not a JS mount flag — so
// there is no React-driven animation state here, and nothing that could ship a stuck
// `opacity: 0` before hydration. See CommandPalette.tsx.

/**
 * Closes an open panel on an outside pointerdown or Escape. Shared by the notifications
 * menu, account menu and command palette so the three don't quietly diverge.
 */
export function useOutsideClose(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    function handlePointer(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose, ref]);
}

export function useGlobalHotkey(key: string, onTrigger: () => void) {
  const handler = useRef(onTrigger);
  useEffect(() => {
    handler.current = onTrigger;
  }, [onTrigger]);
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === key.toLowerCase()) {
        e.preventDefault();
        handler.current();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key]);
}
