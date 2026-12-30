// Generative SVG illustration standing in for the listing photo. No remote
// host, no random seed — every coordinate below is a fixed literal, so the
// markup is identical on every render (and immune to broken-image alt-text
// collisions with the badge row, unlike a loaded photo would be).
export function CameraArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className={className}>
      <rect x="18" y="56" width="164" height="86" rx="16" fill="#D6D8D4" />
      <rect x="78" y="34" width="56" height="26" rx="8" fill="#BCBEB9" />
      <rect x="144" y="44" width="20" height="12" rx="4" fill="#8E908A" />
      <circle cx="40" cy="70" r="5" fill="#8E908A" />
      <circle cx="100" cy="104" r="46" fill="#1B1B1F" />
      <circle cx="100" cy="104" r="46" fill="none" stroke="#A3E635" strokeWidth="3" opacity="0.9" />
      <circle cx="100" cy="104" r="33" fill="#28282E" />
      <circle cx="100" cy="104" r="20" fill="#0E0E11" />
      <circle cx="91" cy="95" r="6" fill="#4A4C52" opacity="0.7" />
    </svg>
  );
}
