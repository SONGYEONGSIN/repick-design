// Fixed, hand-typed listing pool for this candidate's general resale catalog -- five categories
// repick already covers (watch, bag, sneakers, jacket, chair), not one narrow vertical, since the
// device (drag-to-reorder priorities) is meant to work across the whole marketplace, not just one
// product type. No Math.random / Date.now / new Date anywhere in this file or anything that reads
// it: every field below is a literal, and the only thing that moves is which four numbers get
// multiplied together in scoring.ts.
//
// Photo ids are real, fixed Unsplash photos already in production use elsewhere in this catalog
// for these exact items (landing-evolve/r50/b) -- reused because they're confirmed-resolving
// subjects for these categories, not a freshly-guessed id and not a randomised image service.

export type Grade = "Mint" | "Excellent" | "Good";

export const GRADE_RANK: Record<Grade, number> = { Mint: 3, Excellent: 2, Good: 1 };
export const GRADE_LABEL: Record<Grade, string> = {
  Mint: "Mint",
  Excellent: "Excellent",
  Good: "Good",
};

export interface Listing {
  id: string;
  name: string;
  category: string;
  price: number;
  retailPrice: number;
  grade: Grade;
  verified: boolean;
  trustScore: number; // 0-100, repick's seller-history composite (trades, dispute rate, tenure)
  trustLine: string;
  leadDays: number; // 0 = ships today
  tags: string[]; // AI-match-reasoning tags, 3 per listing
  photoId: string; // images.unsplash.com/photo-<id>, no query string needed by next/image
  alt: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "datejust-36",
    name: "Datejust 36mm, fluted bezel",
    category: "Watches",
    price: 5180,
    retailPrice: 6300,
    grade: "Excellent",
    verified: true,
    trustScore: 91,
    trustLine: "Verified seller · 22 trades, 0 disputes",
    leadDays: 6,
    tags: [
      "Movement serial matches accompanying papers",
      "Bezel fluting depth within nominal range",
      "Service history on file, two prior visits",
    ],
    photoId: "1523275335684-37898b6baf30",
    alt: "Close-up of a silver luxury wristwatch with a fluted bezel",
  },
  {
    id: "bolide-mini",
    name: "Structured mini top-handle bag",
    category: "Bags",
    price: 3420,
    retailPrice: 4400,
    grade: "Mint",
    verified: true,
    trustScore: 97,
    trustLine: "Verified seller · 31 trades, 0 disputes",
    leadDays: 9,
    tags: [
      "Stitching count matches atelier specification",
      "Hardware patina consistent with claimed age",
      "Interior serial stamp cross-checked",
    ],
    photoId: "1548036328-c9fa89d128fa",
    alt: "A structured brown leather handbag with rolled top handles",
  },
  {
    id: "air-dawn-23",
    name: "Low-top running sneakers, size 9",
    category: "Sneakers",
    price: 128,
    retailPrice: 220,
    grade: "Excellent",
    verified: false,
    trustScore: 58,
    trustLine: "Unverified seller · 14 trades, 0 disputes",
    leadDays: 2,
    tags: [
      "Outsole wear pattern matches reference photos",
      "Original box and purchase receipt on file",
      "Colorway confirmed against factory records",
    ],
    photoId: "1549298916-b41d501d3772",
    alt: "A pair of white and orange running sneakers against a plain backdrop",
  },
  {
    id: "retro-x-fleece",
    name: "Retro-X fleece jacket, size M",
    category: "Outerwear",
    price: 96,
    retailPrice: 149,
    grade: "Good",
    verified: true,
    trustScore: 72,
    trustLine: "Verified seller · 6 trades, 0 disputes",
    leadDays: 0,
    tags: [
      "Zipper-pull stamp verified against archive",
      "Fleece pile depth measured within spec",
      "No odor flagged by intake scent panel",
    ],
    photoId: "1551028719-00167b16eac5",
    alt: "A cream fleece jacket laid flat on a neutral surface",
  },
  {
    id: "aeron-remastered",
    name: "Ergonomic mesh task chair, size B",
    category: "Furniture",
    price: 610,
    retailPrice: 1195,
    grade: "Excellent",
    verified: false,
    trustScore: 68,
    trustLine: "Unverified seller · 3 trades, 0 disputes",
    leadDays: 14,
    tags: [
      "PostureFit frame casting matches 2017+ spec",
      "Mesh tension even across the full back panel",
      "No pneumatic cylinder leak detected on intake",
    ],
    photoId: "1505843513577-22bb7d21e455",
    alt: "A black ergonomic mesh office chair",
  },
];
