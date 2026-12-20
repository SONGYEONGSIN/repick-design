import { Footprints } from "lucide-react";

/** Fixed aspect-ratio, fixed background, generated-mark media tile — no network image dependency,
 *  no raw <img>, and no decorative gradient baked into the shared wrapper (the brief bans exactly
 *  that for a reused icon-tile/image-frame component). Tone is picked by a fixed index into a
 *  constant palette, never at random, so every render of a given listing looks the same. */
const TONES = ["#f4f4f5", "#fafafa", "#f4f4f5", "#fafafa"] as const;

export function MediaTile({ index }: { index: number }) {
  const tone = TONES[index % TONES.length];
  return (
    <div
      className="flex aspect-square w-12 shrink-0 items-center justify-center rounded-lg border border-zinc-200"
      style={{ backgroundColor: tone }}
      aria-hidden="true"
    >
      <Footprints className="h-5 w-5 text-zinc-400" strokeWidth={1.75} />
    </div>
  );
}
