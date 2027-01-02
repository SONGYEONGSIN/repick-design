import type { LucideIcon } from "lucide-react";

/**
 * Flat icon tile standing in for a photo. Fixed aspect ratio and a solid background so the card
 * never collapses or shifts regardless of load state — there's no remote asset here to fail in
 * the first place. Deliberately flat: no gradient wash, just one border and one icon.
 */
export function ListingTile({ icon: Icon, className = "" }: { icon: LucideIcon; className?: string }) {
  return (
    <div
      className={`flex aspect-[4/3] w-full items-center justify-center rounded-[6px] border border-white/10 bg-[#1C1C24] ${className}`}
    >
      <Icon className="size-10 text-[#B0A4F2]" aria-hidden />
    </div>
  );
}
