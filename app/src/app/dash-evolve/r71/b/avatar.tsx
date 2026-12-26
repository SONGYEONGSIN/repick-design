// Deterministic initials-on-color-circle avatar — no remote image service, no Math.random. The
// fill color is picked from a fixed palette by hashing the owner's name (a simple polynomial
// rolling hash), so a given name always renders the same color on every load.

const PALETTE = ["#fbbf24", "#fb923c", "#2dd4bf", "#38bdf8", "#a78bfa", "#fb7185"];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface InitialsAvatarProps {
  name: string;
  size?: number;
  className?: string;
}

export function InitialsAvatar({ name, size = 20, className = "" }: InitialsAvatarProps) {
  const initials = initialsOf(name);
  const fill = PALETTE[hashString(name) % PALETTE.length];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={name}
      className={`shrink-0 rounded-full ${className}`}
    >
      <circle cx="12" cy="12" r="12" fill={fill} />
      <text x="12" y="12.5" textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="700" fill="#09090b">
        {initials}
      </text>
    </svg>
  );
}
