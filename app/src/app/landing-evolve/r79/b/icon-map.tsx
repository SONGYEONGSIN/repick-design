import { Backpack, Camera, Footprints, Shirt, Tag, Umbrella, Watch } from "lucide-react";
import type { Listing } from "./data";

export const LISTING_ICONS: Record<Listing["icon"], typeof Shirt> = {
  shirt: Shirt,
  umbrella: Umbrella,
  tag: Tag,
  footprints: Footprints,
  camera: Camera,
  backpack: Backpack,
  watch: Watch,
};
