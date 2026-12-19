import type { ComponentType } from "react";
import { Newspaper, Mail, Megaphone, Clapperboard } from "lucide-react";
import type { Channel, Stage } from "./data";

export const CHANNEL_ICON: Record<Channel, ComponentType<{ className?: string }>> = {
  blog: Newspaper,
  newsletter: Mail,
  social: Megaphone,
  video: Clapperboard,
};

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

/** Small round initials mark: never interactive, but the full owner name still reaches
 *  screen readers via a visually-hidden span even though only the initials are painted. */
export function OwnerMark({ name }: { name: string }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-medium text-zinc-700">
      <span aria-hidden="true">{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}

const STAGE_BADGE_LABEL: Record<Stage, string> = {
  idea: "Idea",
  writing: "Writing",
  review: "Review",
  scheduled: "Scheduled",
  published: "Published",
};

export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
      {STAGE_BADGE_LABEL[stage]}
    </span>
  );
}
