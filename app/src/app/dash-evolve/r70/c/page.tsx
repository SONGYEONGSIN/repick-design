import type { Metadata } from "next";
import ThreshClient from "./ThreshClient";

export const metadata: Metadata = {
  title: "Thresh — Hiring Pipeline Console",
  description:
    "Thresh is an internal talent-acquisition console: a five-column kanban pipeline board with an explicit, keyboard-accessible Advance action per candidate, topped by a cumulative hiring funnel whose stage counts and conversion rates are always printed as text, never hover-only.",
};

export default function Page() {
  return <ThreshClient />;
}
