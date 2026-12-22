"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";

/**
 * Closes an open dropdown/popover on an outside click or Escape. Returns only
 * a ref (nothing bundled alongside it) — the open/close boolean stays a plain
 * `useState` at the call site, kept deliberately separate from this hook's
 * return value.
 */
export function useOutsideClose(open: boolean, onClose: () => void): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return ref;
}

export function DropdownPanel({
  open,
  children,
  align = "left",
  label,
  width = "w-64",
}: {
  open: boolean;
  children: ReactNode;
  align?: "left" | "right";
  label: string;
  width?: string;
}) {
  const id = useId();
  if (!open) return null;
  return (
    <div
      id={id}
      role="menu"
      aria-label={label}
      className={`absolute top-[calc(100%+6px)] z-30 ${width} overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/10 motion-safe:animate-[rise_120ms_ease-out] motion-reduce:animate-none ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </div>
  );
}

export function DropdownItem({
  children,
  onClick,
  icon,
}: {
  children: ReactNode;
  onClick?: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 -outline-offset-2 outline-rose-600"
    >
      {icon}
      {children}
    </button>
  );
}
