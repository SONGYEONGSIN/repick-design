// Fixed, hand-written catalogue data for the compare-tray demo. Nothing here is fetched,
// randomized, or time-based — every number a visitor sees is one of these literals, so the
// comparison table can recompute deterministically on every render.

export type SellerTier = "Verified Pro" | "Verified" | "Standard";
export type ConditionGrade = "A" | "A-" | "B+" | "B" | "B-";

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  photoId: string;
  photoAlt: string;
  /** Current asking price, USD. */
  price: number;
  /** Comparable new/retail price, USD — used to derive the price-drop figure. */
  retailPrice: number;
  /** 0–100 AI relevance score against the visitor's stated preferences (fixed demo value). */
  matchPercent: number;
  conditionGrade: ConditionGrade;
  conditionNote: string;
  sellerName: string;
  sellerTier: SellerTier;
  sellerRating: number;
  sellerReviews: number;
  yearsInUse: number;
  shipsFrom: string;
  matchTags: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: "lounge-chair",
    name: "Walnut-frame lounge chair",
    subtitle: "Danish-style studio reissue, 1990s",
    category: "Furniture",
    photoId: "1555041469-a586c61ea9bc",
    photoAlt: "A walnut-framed lounge chair with tan leather cushions, photographed in a bright studio.",
    price: 640,
    retailPrice: 2100,
    matchPercent: 96,
    conditionGrade: "A-",
    conditionNote: "Leather shows a soft patina at the armrests; frame is untouched.",
    sellerName: "Marlowe & Finch",
    sellerTier: "Verified Pro",
    sellerRating: 4.9,
    sellerReviews: 312,
    yearsInUse: 6,
    shipsFrom: "Portland, OR",
    matchTags: ["Rare walnut grain", "Original cushions", "No structural repairs"],
  },
  {
    id: "rangefinder",
    name: "35mm rangefinder camera",
    subtitle: "Mechanical body, serviced 2024",
    category: "Camera",
    photoId: "1495474472287-4d71bcdd2085",
    photoAlt: "A vintage 35mm rangefinder camera resting on a wooden table.",
    price: 410,
    retailPrice: 950,
    matchPercent: 88,
    conditionGrade: "B+",
    conditionNote: "Light brassing on the top plate; shutter was serviced last spring.",
    sellerName: "Harbor Optics",
    sellerTier: "Verified",
    sellerRating: 4.7,
    sellerReviews: 128,
    yearsInUse: 3,
    shipsFrom: "Richmond, VA",
    matchTags: ["Recent service record", "Matches your 35mm kit", "Includes leather case"],
  },
  {
    id: "dive-watch",
    name: "Automatic dive watch",
    subtitle: "Steel case, sapphire replacement crystal",
    category: "Watch",
    photoId: "1523275335684-37898b6baf30",
    photoAlt: "A steel automatic dive watch shown in close-up on a dark background.",
    price: 1250,
    retailPrice: 3400,
    matchPercent: 91,
    conditionGrade: "A",
    conditionNote: "Bracelet re-linked to fit; bezel action is crisp with no play.",
    sellerName: "Ninth & Main",
    sellerTier: "Verified Pro",
    sellerRating: 5.0,
    sellerReviews: 94,
    yearsInUse: 2,
    shipsFrom: "Austin, TX",
    matchTags: ["Full service papers", "Box and both straps", "Matches your steel-tone picks"],
  },
  {
    id: "weekender",
    name: "Full-grain leather weekender",
    subtitle: "Hand-stitched, brass hardware",
    category: "Bag",
    photoId: "1548036328-c9fa89d128fa",
    photoAlt: "A full-grain leather weekender bag with brass buckles, set against a plain backdrop.",
    price: 180,
    retailPrice: 540,
    matchPercent: 79,
    conditionGrade: "B",
    conditionNote: "Corners are scuffed from travel; interior lining is clean.",
    sellerName: "Coastline Trading",
    sellerTier: "Standard",
    sellerRating: 4.5,
    sellerReviews: 201,
    yearsInUse: 4,
    shipsFrom: "Savannah, GA",
    matchTags: ["Fits your carry-on rule", "Rare oxblood color", "Needs a strap conditioner"],
  },
  {
    id: "task-chair",
    name: "Mesh-back task chair",
    subtitle: "Ergonomic tilt-lock base",
    category: "Furniture",
    photoId: "1505843513577-22bb7d21e455",
    photoAlt: "A mesh-back ergonomic office chair photographed against a neutral background.",
    price: 310,
    retailPrice: 900,
    matchPercent: 84,
    conditionGrade: "A-",
    conditionNote: "Casters were replaced; mesh has no tears or sagging.",
    sellerName: "Marlowe & Finch",
    sellerTier: "Verified Pro",
    sellerRating: 4.9,
    sellerReviews: 312,
    yearsInUse: 3,
    shipsFrom: "Portland, OR",
    matchTags: ["Fits your desk-height note", "Lumbar support intact", "Smoke-free office"],
  },
  {
    id: "instant-camera",
    name: "Folding instant camera",
    subtitle: "Rebuilt shutter, new rollers",
    category: "Camera",
    photoId: "1452780212940-6f5c0d14d848",
    photoAlt: "A folding instant camera laid flat on a light surface.",
    price: 95,
    retailPrice: 220,
    matchPercent: 72,
    conditionGrade: "B-",
    conditionNote: "Body shows shelf wear; film-door seal was replaced.",
    sellerName: "Harbor Optics",
    sellerTier: "Verified",
    sellerRating: 4.7,
    sellerReviews: 128,
    yearsInUse: 5,
    shipsFrom: "Richmond, VA",
    matchTags: ["Good starter body", "Tested with fresh film", "Case not included"],
  },
];

/** Pre-selected on first paint so the comparison table is never an empty shell. */
export const DEFAULT_SELECTED_IDS = ["lounge-chair", "dive-watch"];

export const MAX_COMPARE = 4;
export const MIN_FOR_TABLE = 2;
