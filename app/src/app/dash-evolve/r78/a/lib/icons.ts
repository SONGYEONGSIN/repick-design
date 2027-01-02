import { UserPlus, Sparkles, Users, Gauge, AlertTriangle, type LucideIcon } from "lucide-react";
import type { EventType } from "./data";

// Fixed type → glyph mapping. "Deterministic" in the brief sense: the same event type always
// renders the same icon, computed from a lookup table, never from Math.random().
export const EVENT_ICON: Record<EventType, LucideIcon> = {
  signup: UserPlus,
  activated: Sparkles,
  invited: Users,
  threshold: Gauge,
  quiet: AlertTriangle,
};
