import type { Metadata } from "next";
import AppFrame from "./AppFrame";

export const metadata: Metadata = {
  title: "Veridex — Grading QA",
  description:
    "Veridex is repick's condition-grading QA console. A hero band leads with the single north-star figure — grade match rate — and inline supporting stats, above a grade-delta distribution chart and a sortable review queue. Pinning a queue item updates only the hero's pinned-item chip; hovering the chart's bars opens an independent, ephemeral crosshair tooltip that never touches the pin.",
};

export default function Page() {
  return <AppFrame />;
}
