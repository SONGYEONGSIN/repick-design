"use client";

import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ValueSplit } from "./ValueSplit";
import { STAGES } from "./data";
import { COLOR } from "./theme";
import { useVerificationRatchet } from "./useVerificationRatchet";

export default function LandingShell() {
  const ratchet = useVerificationRatchet();

  return (
    <div style={{ backgroundColor: COLOR.bg, color: COLOR.fg }} className="min-h-screen">
      {/* Scoped to this route only — never touches shared globals.css. Respects
          prefers-reduced-motion directly in CSS, no JS gating needed for this one effect. */}
      <style>{`
        @keyframes r61b-badge-pop {
          0% { transform: scale(0.82); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.55); }
          55% { transform: scale(1.14); box-shadow: 0 0 0 9px rgba(79, 70, 229, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
        }
        .r61b-pop { animation: r61b-badge-pop 700ms ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .r61b-pop { animation: none; }
        }
      `}</style>

      <Hero {...ratchet} />
      <ProductPreview />
      <ValueSplit
        earnedCount={ratchet.earnedCount}
        confidenceScore={ratchet.confidenceScore}
        totalStages={STAGES.length}
      />
      <SocialProof />
      <ClosingCTA
        earnedCount={ratchet.earnedCount}
        confidenceScore={ratchet.confidenceScore}
        totalStages={STAGES.length}
      />
    </div>
  );
}
