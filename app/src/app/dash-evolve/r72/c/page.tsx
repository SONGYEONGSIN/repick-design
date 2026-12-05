import type { Metadata } from "next";
import BaseloadClient from "./BaseloadClient";

export const metadata: Metadata = {
  title: "Baseload — Capacity Trading Desk",
  description:
    "Baseload is a reserved-capacity trading desk for cloud compute commitments. A fixed, independently sortable and filterable pool rail sits left of a dominant utilization chart that carries its own always-visible current value, time-range toggle and keyboard-reachable crosshair; the right-hand pane holds a pinned-pool inspector that updates only on an explicit pin action and a desk-wide activity feed filtered by its own event-type control, neither of which mirrors the rail's current selection.",
};

export default function Page() {
  return <BaseloadClient />;
}
