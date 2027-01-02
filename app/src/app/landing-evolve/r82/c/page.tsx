import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — Spend 100 priority points, see who actually wins",
  description:
    "Drag repick's four constrained priority sliders -- Condition, Price fairness, Speed of delivery, Seller trust -- and watch the weighted radar and the single best-fit listing recompute live from a fixed pool of verified, graded sellers.",
};

export default function Page() {
  return <Client />;
}
