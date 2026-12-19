"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Popover({
  label,
  trigger,
  align = "right",
  children,
}: {
  label: string;
  trigger: (props: { open: boolean; triggerProps: React.ButtonHTMLAttributes<HTMLButtonElement> }) => ReactNode;
  align?: "left" | "right";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      {trigger({
        open,
        triggerProps: {
          ref: triggerRef,
          "aria-expanded": open,
          "aria-label": label,
          onClick: () => setOpen((v) => !v),
          type: "button",
        } as React.ButtonHTMLAttributes<HTMLButtonElement> & { ref: React.Ref<HTMLButtonElement> },
      })}
      {open && (
        <div
          className={`absolute top-full z-40 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
