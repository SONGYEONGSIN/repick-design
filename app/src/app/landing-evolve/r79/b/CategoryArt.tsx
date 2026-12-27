import { LISTING_ICONS } from "./icon-map";
import type { Listing } from "./data";
import { ACCENT_STRONG } from "./ui";

// Deterministic dot-grid backdrop — integer coordinates only (no triangulated floats),
// generated once from fixed loop bounds, never from Math.random().
const DOTS: { x: number; y: number }[] = [];
for (let row = 0; row < 5; row++) {
  for (let col = 0; col < 7; col++) {
    DOTS.push({ x: 12 + col * 20, y: 12 + row * 20 });
  }
}

/**
 * Generative CSS/SVG placeholder in place of real photography — a fixed aspect-ratio,
 * fixed background-color container (never a raw <img>, so no CDN failure / alt-text
 * reflow risk) with a category icon and a flat dot-grid. No gradients.
 */
export function CategoryArt({
  listing,
  accent = false,
}: {
  listing: Listing;
  accent?: boolean;
}) {
  const Icon = LISTING_ICONS[listing.icon];

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border ${
        accent ? "border-[#E11D48]/30 bg-rose-50" : "border-zinc-200 bg-zinc-100"
      }`}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 140 100" preserveAspectRatio="none">
        {DOTS.map((d) => (
          <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={1} fill={accent ? ACCENT_STRONG : "#A1A1AA"} opacity={0.22} />
        ))}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon
          className={accent ? "h-10 w-10 text-[#BE123C]" : "h-10 w-10 text-zinc-600"}
          strokeWidth={1.5}
        />
      </div>
    </div>
  );
}
