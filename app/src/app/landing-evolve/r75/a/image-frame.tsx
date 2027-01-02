import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Shared photo container. Fixed aspect ratio + solid background so a slow or
 * failed remote load never collapses the layout. No gradient anywhere in this
 * component — every instance that reuses it inherits a flat, bordered frame only.
 */
export function ImageFrame({
  photoId,
  alt,
  sizes,
  priority = false,
  aspect = "aspect-[4/5]",
  className = "",
  children,
}: {
  photoId: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  aspect?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`relative ${aspect} w-full overflow-hidden rounded-[6px] border border-white/10 bg-[#16161C] ${className}`}
    >
      <Image
        src={`https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=800&q=80`}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      {children}
    </div>
  );
}
