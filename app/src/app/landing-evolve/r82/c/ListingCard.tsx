"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ChevronDown, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { discountPercent, type Listing } from "./data";
import {
  ACCENT,
  ACCENT_TEXT,
  BORDER,
  BORDER_STRONG,
  FG,
  FOCUS_RING,
  MUTED,
  ON_ACCENT_TEXT,
  SURFACE,
} from "./tokens";

/**
 * Shared by the Hero's best-fit recommendation, the Product preview grid, and the Value section's
 * runner-up strip. Badges are never absolutely positioned over the photo -- they live in their
 * own row below a fixed-aspect-ratio, background-colored image frame, so a failed/slow remote
 * image never collides with overlay text and the layout never shifts.
 */
export function ListingCard({
  item,
  score,
  featured = false,
  isCurrentBestFit = false,
}: {
  item: Listing;
  score: number;
  featured?: boolean;
  isCurrentBestFit?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();

  return (
    <article
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl"
      style={{
        backgroundColor: SURFACE,
        border: `1px solid ${isCurrentBestFit ? ACCENT : BORDER}`,
        boxShadow: isCurrentBestFit ? `0 0 0 1px ${ACCENT}` : undefined,
      }}
    >
      {/* Fixed aspect-ratio + background color: no layout shift on load failure/delay, and a
          broken-image alt string has nowhere to collide with badge content below it. */}
      <div className="relative aspect-[4/3] w-full" style={{ backgroundColor: BORDER }}>
        <Image
          src={`https://images.unsplash.com/photo-${item.photoId}?auto=format&fit=crop&w=640&q=75`}
          alt={item.alt}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
        {isCurrentBestFit && (
          <div
            className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold"
            style={{ backgroundColor: "rgba(27,20,32,0.72)", color: "#FFFFFF" }}
          >
            <Trophy className="size-3.5" aria-hidden="true" />
            Current best fit for your mix
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-extrabold tracking-[-0.02em]" style={{ color: FG }}>
            {item.title}
          </p>
          <p className="mt-0.5 text-sm font-normal" style={{ color: MUTED }}>
            {item.kind}
          </p>
        </div>

        {/* Badge row: live weighted fit% + condition grade + seller verification -- icon AND
            text on every one, never color alone, and never overlaid on the photo above. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
            style={{ backgroundColor: "#FFFFFF", border: `1px solid ${BORDER_STRONG}`, color: ACCENT_TEXT }}
          >
            {score}% fit
          </span>
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
            style={{ backgroundColor: "#FFFFFF", border: `1px solid ${BORDER_STRONG}`, color: FG }}
          >
            Grade {item.grade}
          </span>
          {item.verified && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{ backgroundColor: "#FFFFFF", border: `1px solid ${BORDER_STRONG}`, color: FG }}
            >
              <ShieldCheck className="size-3.5" style={{ color: ACCENT_TEXT }} aria-hidden="true" />
              Seller verified
            </span>
          )}
        </div>

        {/* AI match-reasoning tag -- static, trait-authentication copy (independent of the live
            fit score above, which is the weighted-allocation number). */}
        <p className="flex items-start gap-1.5 text-xs font-normal leading-[1.5]" style={{ color: MUTED }}>
          <Sparkles className="mt-0.5 size-3.5 shrink-0" style={{ color: ACCENT_TEXT }} aria-hidden="true" />
          {item.reasoning}
        </p>

        {/* Before/after discount -- always derived from originalPrice/verifiedPrice. */}
        <div className="mt-auto flex items-center gap-2 pt-1">
          <span className="text-sm font-normal tabular-nums line-through" style={{ color: MUTED }}>
            ${item.originalPrice}
          </span>
          <span className="text-lg font-extrabold tabular-nums" style={{ color: FG }}>
            ${item.verifiedPrice}
          </span>
          <span
            className="ml-auto inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
            style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
          >
            -{discountPercent(item)}%
          </span>
        </div>

        {featured && (
          <div className="mt-1 border-t pt-3" style={{ borderColor: BORDER }}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={detailId}
              onClick={() => setExpanded((value) => !value)}
              className={`flex min-h-6 w-full items-center justify-between gap-2 rounded-lg py-1 text-left text-sm font-semibold transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
              style={{ color: ACCENT_TEXT }}
            >
              Why this is the best fit right now
              <ChevronDown
                className={`size-4 shrink-0 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {expanded && (
              <p id={detailId} className="mt-2 text-sm font-normal leading-[1.6]" style={{ color: MUTED }}>
                {item.reasoningDetail}
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
