import Image from "next/image";
import avatarMo from "../assets/avatar-mo.png";
import avatarTl from "../assets/avatar-tl.png";
import avatarPn from "../assets/avatar-pn.png";
import avatarSo from "../assets/avatar-so.png";
import avatarJv from "../assets/avatar-jv.png";
import type { Reviewer } from "../lib/data";

const AVATAR_MAP: Record<string, typeof avatarMo> = {
  "avatar-mo": avatarMo,
  "avatar-tl": avatarTl,
  "avatar-pn": avatarPn,
  "avatar-so": avatarSo,
  "avatar-jv": avatarJv,
};

export default function AvatarImg({
  reviewer,
  size = 24,
  className = "",
  decorative = true,
}: {
  reviewer: Reviewer;
  size?: number;
  className?: string;
  /** false when no adjacent text names the reviewer (e.g. an avatar-only table cell) — the
   *  image then carries the accessible name itself instead of being purely decorative. */
  decorative?: boolean;
}) {
  const src = AVATAR_MAP[reviewer.avatar];
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-white/10 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={decorative ? "" : reviewer.name}
        width={size}
        height={size}
        className="rounded-full object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center rounded-full text-[9px] font-medium text-white/90"
        style={{ fontSize: Math.max(8, size * 0.36) }}
      >
        {reviewer.initials}
      </span>
    </span>
  );
}
