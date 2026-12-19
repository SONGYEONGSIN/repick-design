import { Backpack, Bike, Camera, Lamp, Laptop, Watch, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { Backpack, Bike, Camera, Lamp, Laptop, Watch };

/**
 * A fixed-aspect-ratio image stand-in: a flat tone block plus a centered glyph, generated entirely
 * in markup (no remote host, no raster file, so there's nothing to 404 in the dev sandbox and
 * nothing for an `<img>` tag's fallback alt text to collide with). The frame reserves its own
 * aspect ratio and background color up front, so a slow glyph import never shifts layout.
 */
export default function IconFrame({
  icon,
  tone,
  label,
  accent = false,
}: {
  icon: keyof typeof ICONS;
  tone: string;
  label: string;
  accent?: boolean;
}) {
  const Icon = ICONS[icon];
  return (
    <div
      className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10"
      style={{ backgroundColor: tone }}
      role="img"
      aria-label={label}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 24% 22%, rgba(255,255,255,0.10), transparent 42%)",
        }}
      />
      <Icon
        aria-hidden
        strokeWidth={1.25}
        className={accent ? "relative h-14 w-14 text-[#A78BFA] sm:h-16 sm:w-16" : "relative h-14 w-14 text-zinc-400 sm:h-16 sm:w-16"}
      />
    </div>
  );
}
