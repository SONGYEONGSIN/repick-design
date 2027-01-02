import { Backpack, Camera, Footprints, Lamp, Shirt, Watch } from "lucide-react";
import type { Category } from "./data";
import { BORDER, ILLUSTRATION_BG, MUTED } from "./tokens";

const CATEGORY_ICON: Record<Category, typeof Camera> = {
  jacket: Shirt,
  camera: Camera,
  sneaker: Footprints,
  watch: Watch,
  backpack: Backpack,
  lamp: Lamp,
};

// A fixed pool of scuff-mark strokes, coordinates rounded to 2 decimals. Each card slices the
// first N of these (N = beforeMarks) instead of generating anything at random, so the "before"
// half always draws the same marks on every render.
const SCUFF_LINES: [number, number, number, number][] = [
  [18.25, 20.1, 36.4, 29.8],
  [62.7, 18.4, 80.15, 31.6],
  [22.1, 62.3, 40.6, 73.9],
  [58.8, 60.15, 78.3, 70.45],
];

function BeforeAfterGrid({
  category,
  beforeMarks,
  blurred,
}: {
  category: Category;
  beforeMarks: number;
  blurred: boolean;
}) {
  const Icon = CATEGORY_ICON[category];
  const marks = SCUFF_LINES.slice(0, beforeMarks);

  return (
    <div
      className={`grid h-full w-full grid-cols-2 ${blurred ? "blur-md" : ""}`}
      style={{ backgroundColor: ILLUSTRATION_BG }}
    >
      {/* Before half */}
      <div
        className="relative flex flex-col items-center justify-center gap-2"
        style={{ borderRight: `1px solid ${BORDER}` }}
      >
        <Icon className="size-9 sm:size-10" strokeWidth={1.5} style={{ color: MUTED }} />
        {marks.length > 0 && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
            {marks.map(([x1, y1, x2, y2], i) => (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={MUTED}
                strokeWidth={1.4}
                strokeLinecap="round"
                opacity={0.55}
              />
            ))}
          </svg>
        )}
        <span className="text-[10px] font-semibold uppercase" style={{ color: MUTED, letterSpacing: "0.16em" }}>
          Before
        </span>
      </div>

      {/* After half — same icon, no scuff marks: the graded, cleaned listing photo */}
      <div className="relative flex flex-col items-center justify-center gap-2">
        <Icon className="size-9 text-white sm:size-10" strokeWidth={1.5} />
        <span className="text-[10px] font-semibold uppercase text-white" style={{ letterSpacing: "0.16em" }}>
          After
        </span>
      </div>
    </div>
  );
}

/**
 * Deterministic SVG/CSS stand-in for a before/after condition photo pair — no remote image host,
 * so there is no "no-random-image-host" risk and no load-failure/alt-text collision risk either.
 * Every card reserves the exact same aspect-[4/3] footprint in both the obscured and the revealed
 * state (CLS-safety).
 *
 * The obscured state's blur is a *static* filter on its own layer, not an animated one: the
 * reveal transition itself only crossfades opacity between a permanently-blurred layer and a
 * permanently-sharp layer, which keeps the animated property to opacity alone (transform/opacity
 * only, compositor thread) rather than animating the blur radius.
 */
export function CardIllustration({
  category,
  beforeMarks,
  revealed,
}: {
  category: Category;
  beforeMarks: number;
  revealed: boolean;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div
        className={`absolute inset-0 transition-opacity duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0 ${
          revealed ? "opacity-0" : "opacity-100"
        }`}
      >
        <BeforeAfterGrid category={category} beforeMarks={beforeMarks} blurred />
      </div>
      <div
        className={`absolute inset-0 transition-opacity duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0 ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        <BeforeAfterGrid category={category} beforeMarks={beforeMarks} blurred={false} />
      </div>
    </div>
  );
}
