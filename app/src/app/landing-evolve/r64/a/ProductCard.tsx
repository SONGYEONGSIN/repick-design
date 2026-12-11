"use client";

import Image from "next/image";
import { Lock, Percent, ShieldAlert, ShieldCheck, Sparkles, Star } from "lucide-react";
import type { Product } from "./data";
import { checksRemainingFor, discountPct, formatUsd, isQualified } from "./model";
import {
  ACCENT,
  ACCENT_SOFT_BG,
  ACCENT_TINT,
  BORDER,
  FG,
  MUTED,
  ON_ACCENT_TEXT,
  PENDING_BORDER,
  PROSE_WIDTH_CARD,
  SURFACE,
  SURFACE_RAISED,
} from "./tokens";

interface ProductCardProps {
  product: Product;
  score: number;
  /** Compact: used inside the Hero; full: used in the product-preview grid. */
  variant?: "compact" | "full";
}

/**
 * The one card component shared by the Hero and the Product Preview section. Carries all four
 * required proof badges — match %, condition grade, seller verification, before/after discount —
 * in a plain row BELOW the photo (never absolutely overlaid on top of it), so a failed remote
 * image load never collides with the browser's default alt-text layout. The "protection" status
 * beneath the badges is the ONE part of this card that changes with the live trust score: it
 * reads isQualified()/checksRemainingFor() directly from the score prop, never a fixed label.
 */
export function ProductCard({ product, score, variant = "full" }: ProductCardProps) {
  const pct = discountPct(product);
  const qualified = isQualified(product, score);
  const remaining = checksRemainingFor(product, score);
  const compact = variant === "compact";

  return (
    <div
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl"
      style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE }}
    >
      <div
        className={compact ? "relative aspect-[16/7] w-full" : "relative aspect-[4/3] w-full"}
        style={{ backgroundColor: SURFACE_RAISED }}
      >
        <Image
          src={`https://images.unsplash.com/photo-${product.photoId}?auto=format&fit=crop&w=640&q=80`}
          alt={product.alt}
          fill
          sizes={compact ? "(max-width: 768px) 92vw, 420px" : "(max-width: 768px) 92vw, 280px"}
          className="object-cover"
        />
      </div>

      <div className={compact ? "flex min-w-0 flex-col gap-2 p-3.5" : "flex min-w-0 flex-col gap-2.5 p-4"}>
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-[15px] font-extrabold" style={{ color: FG }}>
            {product.title}
          </p>
        </div>

        <p className="text-sm">
          <span className="font-extrabold tabular-nums" style={{ color: FG }}>
            {formatUsd(product.price)}
          </span>{" "}
          <span className="font-normal tabular-nums line-through" style={{ color: MUTED }}>
            {formatUsd(product.originalPrice)}
          </span>
        </p>

        {/* The four required proof badges, in a row below the photo. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
            style={{ backgroundColor: SURFACE_RAISED, color: FG, border: `1px solid ${BORDER}` }}
          >
            <Sparkles className="h-3 w-3" style={{ color: ACCENT_TINT }} aria-hidden="true" />
            {product.matchPct}% match
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
            style={{ backgroundColor: SURFACE_RAISED, color: FG, border: `1px solid ${BORDER}` }}
          >
            <Star className="h-3 w-3" style={{ color: ACCENT_TINT }} aria-hidden="true" />
            Grade {product.conditionGrade}/10 · {product.conditionLabel}
          </span>
          {product.verifiedSeller ? (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{ backgroundColor: SURFACE_RAISED, color: FG, border: `1px solid ${BORDER}` }}
            >
              <ShieldCheck className="h-3 w-3" style={{ color: ACCENT_TINT }} aria-hidden="true" />
              Verified seller
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{ backgroundColor: SURFACE_RAISED, color: MUTED, border: `1px solid ${BORDER}` }}
            >
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              Seller unverified
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
            style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
          >
            <Percent className="h-3 w-3" aria-hidden="true" />
            {pct}% off
          </span>
        </div>

        {!compact ? (
          <ul className="space-y-1">
            {product.reasonTags.map((tag) => (
              <li key={tag} className={`flex items-start gap-1.5 text-[11px] font-normal leading-[1.5] ${PROSE_WIDTH_CARD}`} style={{ color: MUTED }}>
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0" style={{ color: ACCENT_TINT }} aria-hidden="true" />
                <span>{tag}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {/* The one live element: buyer-protection status, driven entirely by the trust score. */}
        <div
          className="mt-1 flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[11px] font-semibold"
          style={
            qualified
              ? { backgroundColor: ACCENT_SOFT_BG, color: FG }
              : { border: `1px solid ${PENDING_BORDER}`, color: MUTED }
          }
        >
          <span className="inline-flex items-center gap-1.5">
            {qualified ? (
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: ACCENT_TINT }} aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {qualified ? "Protected — buyer protection applies" : "Protection pending"}
          </span>
          {!qualified ? (
            <span className="tabular-nums" style={{ color: MUTED }}>
              {remaining} check{remaining === 1 ? "" : "s"} to go
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
