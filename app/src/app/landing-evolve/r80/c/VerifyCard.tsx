"use client";

import { BadgeCheck, Lock } from "lucide-react";
import type { Listing } from "./data";
import { CardIllustration } from "./illustration";
import { ACCENT, ACCENT_SOFT_BG, ACCENT_TINT, BORDER, BORDER_STRONG, FOCUS_RING, MUTED, SURFACE } from "./tokens";

/**
 * One card in the 6-up verification grid. This is a real `<button>` in both states — obscured
 * and revealed — never a div with a click handler, and it never unmounts/remounts between
 * states, so a visitor who reveals it with the keyboard never loses focus. Clicking an
 * already-revealed card is a harmless no-op (the parent's reveal set is idempotent).
 *
 * The image area reserves the same aspect-[4/3] footprint and the info strip below it reserves
 * the same fixed height in both states — revealing a card changes what is drawn inside those
 * boxes, never their size, so there is no CLS between states.
 */
export function VerifyCard({
  item,
  revealed,
  onReveal,
}: {
  item: Listing;
  revealed: boolean;
  onReveal: (id: string) => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={revealed}
        onClick={() => onReveal(item.id)}
        className={`group block w-full rounded-xl text-left transition-transform duration-200 ease-out hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${FOCUS_RING}`}
        style={{ backgroundColor: SURFACE, border: `1px solid ${revealed ? BORDER_STRONG : BORDER}` }}
      >
        {/* Image area: fixed footprint in both states. */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl">
          <CardIllustration category={item.category} beforeMarks={item.beforeMarks} revealed={revealed} />

          {/* Scrim: a solid-color layer over a synthetic illustration we fully control (not a
              remote photo), so there is no load-failure/alt-text collision risk — kept as its
              own layer rather than text baked onto the artwork, and the verification badges
              (grade / auth / payout) still live in the separated info strip below, never here. */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0B0B0F]/80 transition-opacity duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0 group-hover:bg-[#0B0B0F]/65 ${
              revealed ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            <Lock className="size-5" style={{ color: ACCENT_TINT }} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Tap to verify
            </span>
          </div>
        </div>

        {/* Info strip: a separated row below the image, fixed height in both states — tall
            enough for the revealed content's worst-case wrap at the narrowest card width this
            grid ever renders at (xl breakpoint, 3 columns), so revealing a card never clips its
            own text or shifts the page. */}
        <div className="flex h-[212px] flex-col gap-2 overflow-hidden px-4 py-4">
          <p className="text-sm font-semibold text-white">{item.name}</p>
          <p className="text-xs font-normal" style={{ color: MUTED }}>
            {item.kind}
          </p>

          {!revealed ? (
            <p className="mt-1 text-xs font-normal leading-[1.5]" style={{ color: MUTED }}>
              Grade, authentication, and payout stay hidden until you verify this listing.
            </p>
          ) : (
            <>
              <div className="mt-1 flex min-w-0 items-center gap-2">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: ACCENT_SOFT_BG, border: `1px solid ${ACCENT}` }}
                >
                  {item.grade}
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-white">
                  <BadgeCheck className="size-3.5 shrink-0" style={{ color: ACCENT_TINT }} aria-hidden="true" />
                  Authenticated
                </span>
              </div>
              <p className="flex items-baseline gap-1.5">
                <span className="text-xs font-normal" style={{ color: MUTED }}>
                  Est. payout
                </span>
                <span className="text-sm font-extrabold tabular-nums text-white">${item.payout}</span>
              </p>
              <p className="text-xs font-normal leading-[1.5]" style={{ color: MUTED }}>
                {item.authNote}
              </p>
            </>
          )}
        </div>
      </button>
    </li>
  );
}
