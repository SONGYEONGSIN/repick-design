// native/src/evolve/r81/b/data.ts
// Deterministic dummy data for the co-seller listing approval queue.
// No Math.random / Date.now / argument-less `new Date()` — fixed strings only.

import { tokens } from "../../../tokens";

export interface PendingListing {
  id: string;
  title: string;
  priceLabel: string;
  teammateName: string;
  submittedAtLabel: string;
  swatchColor: string;
}

// Deterministic cycle through the neutral photo-placeholder swatches — index-based,
// not random, so thumbnails vary without any real image asset.
const swatchCycle = [tokens.color.swatch1, tokens.color.swatch2, tokens.color.swatch3];

function swatchForIndex(index: number): string {
  return swatchCycle[index % swatchCycle.length];
}

export const initialPendingListings: PendingListing[] = [
  {
    id: "draft-2201",
    title: "Vintage Leather Jacket — Brown, Size M",
    priceLabel: "$128.00",
    teammateName: "Dana Ruiz",
    submittedAtLabel: "Submitted Dec 28, 9:14 AM",
    swatchColor: swatchForIndex(0),
  },
  {
    id: "draft-2202",
    title: "Nikon F3 35mm Film Camera, Body Only",
    priceLabel: "$215.00",
    teammateName: "Marcus Webb",
    submittedAtLabel: "Submitted Dec 28, 11:02 AM",
    swatchColor: swatchForIndex(1),
  },
  {
    id: "draft-2203",
    title: "Set of 4 Mid-Century Dining Chairs",
    priceLabel: "$340.00",
    teammateName: "Priya Nair",
    submittedAtLabel: "Submitted Dec 29, 8:40 AM",
    swatchColor: swatchForIndex(2),
  },
  {
    id: "draft-2204",
    title: "Kids' Snowboard, 120cm, Lightly Used",
    priceLabel: "$64.00",
    teammateName: "Dana Ruiz",
    submittedAtLabel: "Submitted Dec 29, 1:27 PM",
    swatchColor: swatchForIndex(3),
  },
  {
    id: "draft-2205",
    title: "Cast Iron Dutch Oven, 6-Quart, Enamel",
    priceLabel: "$46.50",
    teammateName: "Okonkwo Bello",
    submittedAtLabel: "Submitted Dec 29, 4:55 PM",
    swatchColor: swatchForIndex(4),
  },
  {
    id: "draft-2206",
    title: "Road Bike, 54cm Frame, New Tires",
    priceLabel: "$410.00",
    teammateName: "Marcus Webb",
    submittedAtLabel: "Submitted Dec 30, 7:18 AM",
    swatchColor: swatchForIndex(5),
  },
];
