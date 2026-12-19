import { tiltDegrees } from "../data";

interface BalanceBeamProps {
  weightPct: number;
}

/**
 * A literal balance scale, not a gauge or a bar chart. The beam itself rotates around a fixed pivot
 * as `weightPct` moves — its two endpoints are trig-derived from the tilt angle (rounded to 2
 * decimals, same as the angle itself, so server and client render the identical markup). The two
 * trays hang by a plumb-straight vertical line from each endpoint and are never rotated themselves,
 * the same way a real pan stays level under gravity regardless of how far the beam tips — so no
 * second trig pass is needed for them, just one vertical offset added to an already-rounded point.
 */
export function BalanceBeam({ weightPct }: BalanceBeamProps) {
  const angle = tiltDegrees(weightPct); // -12..12, already rounded to 2 decimals
  const rad = (angle * Math.PI) / 180;
  const cx = 160;
  const cy = 58;
  const half = 104;
  const hang = 40;

  const round2 = (n: number) => Math.round(n * 100) / 100;

  const leftX = round2(cx - half * Math.cos(rad));
  const leftY = round2(cy - half * Math.sin(rad));
  const rightX = round2(cx + half * Math.cos(rad));
  const rightY = round2(cy + half * Math.sin(rad));

  const trayLeftX = leftX;
  const trayLeftY = leftY + hang;
  const trayRightX = rightX;
  const trayRightY = rightY + hang;

  const sellerShare = 100 - weightPct;

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 320 180"
        role="img"
        aria-label={`Balance scale, currently weighted ${sellerShare} percent toward the seller's own description and ${weightPct} percent toward repick's inspection`}
        className="mx-auto h-auto w-full max-w-[320px]"
      >
        {/* Stand */}
        <polygon points="150,170 170,170 160,136" fill="#27272E" />
        <rect x="156" y="20" width="8" height="118" rx="2" fill="#27272E" />

        {/* Beam, rotated about the pivot */}
        <line
          x1={leftX}
          y1={leftY}
          x2={rightX}
          y2={rightY}
          stroke="#F59E0B"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={7} fill="#FBBF24" />

        {/* Hanging strings — plumb straight, never rotated */}
        <line x1={leftX} y1={leftY} x2={trayLeftX} y2={trayLeftY} stroke="#52525B" strokeWidth={2} />
        <line x1={rightX} y1={rightY} x2={trayRightX} y2={trayRightY} stroke="#52525B" strokeWidth={2} />

        {/* Trays */}
        <rect x={trayLeftX - 42} y={trayLeftY - 10} width={84} height={20} rx={10} fill="#18181D" stroke="#3F3F46" />
        <rect x={trayRightX - 42} y={trayRightY - 10} width={84} height={20} rx={10} fill="#18181D" stroke="#3F3F46" />

        <text x={trayLeftX} y={trayLeftY + 4} textAnchor="middle" fontSize="10" fontWeight={600} letterSpacing="0.02em" fill="#D4D4D8">
          Seller
        </text>
        <text x={trayRightX} y={trayRightY + 4} textAnchor="middle" fontSize="10" fontWeight={600} letterSpacing="0.02em" fill="#D4D4D8">
          repick
        </text>
      </svg>

      <p className="mt-1 text-center font-mono text-[12px] font-extrabold tracking-[0.12em] text-white">
        {sellerShare}<span className="text-[#A1A1AA]">%</span>
        <span aria-hidden="true" className="mx-2 text-[#A1A1AA]">/</span>
        {weightPct}<span className="text-[#A1A1AA]">%</span>
      </p>
      <p className="mt-0.5 text-center text-[10px] font-normal tracking-[0.02em] text-[#A1A1AA]">
        seller&rsquo;s word vs. repick&rsquo;s inspection
      </p>
    </div>
  );
}
