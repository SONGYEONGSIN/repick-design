/**
 * Fixed, controlled product photos (Unsplash, specific photo ids — never a random-seed service)
 * and deterministic listing data. `discountPercent` is never stored — every consumer derives it
 * from `price` / `originalPrice` so the badge can't drift from the two real numbers.
 */

export interface Listing {
  id: string;
  name: string;
  category: string;
  image: { src: string; alt: string };
  price: number;
  originalPrice: number;
  grade: string;
  matchPercent: number;
  matchReason: string;
  verifiedLabel: string;
}

export const LISTINGS: readonly Listing[] = [
  {
    id: "phone-12-pro",
    name: "Phone 12 Pro, 128GB",
    category: "Smartphones",
    image: {
      src: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=640&h=480&q=80",
      alt: "Smartphone with triple camera lens lying on a flat surface",
    },
    price: 389,
    originalPrice: 560,
    grade: "Grade A — Like new",
    matchPercent: 97,
    matchReason: "Unlocked, battery health 91%, no case scratches detected",
    verifiedLabel: "Verified seller",
  },
  {
    id: "laptop-air-13",
    name: 'Ultrabook Air 13"',
    category: "Laptops",
    image: {
      src: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=640&h=480&q=80",
      alt: "Open laptop computer resting on a desk",
    },
    price: 612,
    originalPrice: 899,
    grade: "Grade B+ — Light wear",
    matchPercent: 92,
    matchReason: "512GB SSD, 97% cycle health, minor edge wear only",
    verifiedLabel: "Verified seller",
  },
  {
    id: "earbuds-pro-2",
    name: "Wireless Earbuds Pro 2",
    category: "Audio",
    image: {
      src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&h=480&q=80",
      alt: "Pair of wireless earbuds with charging case",
    },
    price: 94,
    originalPrice: 149,
    grade: "Grade A — Like new",
    matchPercent: 95,
    matchReason: "Case battery 100%, both earpieces tested, seals included",
    verifiedLabel: "Verified seller",
  },
] as const;

export function discountPercent(listing: Pick<Listing, "price" | "originalPrice">): number {
  return Math.round((1 - listing.price / listing.originalPrice) * 100);
}
