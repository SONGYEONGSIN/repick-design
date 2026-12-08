// Fixed product fixtures. Every number here is authored, not generated — the "live"
// state in this route is strictly urgency + insured, recomputed through lib/timeline.ts.

export interface Product {
  id: string;
  name: string;
  category: "Outerwear" | "Audio" | "Footwear" | "Electronics";
  photoId: string; // images.unsplash.com/photo-<id>
  matchPercent: number;
  grade: string;
  verified: boolean;
  originalPrice: number;
  discountedPrice: number;
  reasonTags: [string, string, string];
}

export const PRODUCTS: Product[] = [
  {
    id: "jacket-m65",
    name: "Field Jacket — M65",
    category: "Outerwear",
    photoId: "1551028719-00167b16eac5",
    matchPercent: 96,
    grade: "A−",
    verified: true,
    originalPrice: 210,
    discountedPrice: 148,
    reasonTags: ["Stitch wear matches photos", "No odor flagged", "Zipper tested 20×"],
  },
  {
    id: "anc-headphones",
    name: "Wireless ANC Headphones",
    category: "Audio",
    photoId: "1484704849700-f032a568e944",
    matchPercent: 91,
    grade: "B+",
    verified: true,
    originalPrice: 260,
    discountedPrice: 171,
    reasonTags: ["Battery holds 92%", "Ear pads unworn", "Case + cable included"],
  },
  {
    id: "trail-shoes",
    name: "Trail Running Shoes 9.5",
    category: "Footwear",
    photoId: "1542291026-7eec264c27ff",
    matchPercent: 88,
    grade: "B",
    verified: true,
    originalPrice: 140,
    discountedPrice: 92,
    reasonTags: ["Tread depth verified", "Sizing confirmed", "No sole separation"],
  },
  {
    id: "mirrorless-body",
    name: "Mirrorless Camera Body",
    category: "Electronics",
    photoId: "1516035069371-29a1b244cc32",
    matchPercent: 94,
    grade: "A",
    verified: true,
    originalPrice: 640,
    discountedPrice: 430,
    reasonTags: ["Shutter count logged", "Sensor dust-free", "Grip intact"],
  },
];

export const HERO_PRODUCT = PRODUCTS[0];
