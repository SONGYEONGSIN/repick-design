import {
  Package,
  DollarSign,
  RotateCcw,
  Clock,
  ShieldAlert,
  Truck,
  Tag,
  Recycle,
  type LucideIcon,
} from "lucide-react";

export const ACCENT = "#2541B2";
export const ACCENT_SOFT = "#EEF1FB";
export const ACCENT_BORDER = "#C7D2F0";

export const ICONS: Record<string, LucideIcon> = {
  "open-returns": Package,
  "refund-value": DollarSign,
  "restock-rate": RotateCcw,
  "processing-time": Clock,
  "fraud-flags": ShieldAlert,
  "carrier-sla": Truck,
  "top-reason": Tag,
  "resale-recovery": Recycle,
};

// Categorical palettes per tile, chosen by the metric's semantics (blue =
// informational/neutral, green = favorable metric, red = risk metric) so hue
// carries meaning rather than being decorative — each slice is also labelled
// in text immediately below the bar, so colour is never the only encoding.
export const PALETTES: Record<string, string[]> = {
  "open-returns": ["#2541B2", "#5873D0", "#93A8E8", "#D6DEF7"],
  "refund-value": ["#2541B2", "#6C8EEB", "#C7D2F0"],
  "restock-rate": ["#1F6F5C", "#59A68C", "#BFE3D6"],
  "processing-time": ["#2541B2", "#6C8EEB", "#C7D2F0"],
  "fraud-flags": ["#B23A2E", "#D9776C", "#F1B8B0"],
  "carrier-sla": ["#2541B2", "#6C8EEB", "#C7D2F0"],
  "top-reason": ["#2541B2", "#5873D0", "#8AA0E4", "#BBC8F0", "#E4E4E7"],
  "resale-recovery": ["#1F6F5C", "#59A68C", "#BFE3D6"],
};
