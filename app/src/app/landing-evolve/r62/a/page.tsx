import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — Priority Stack",
  description:
    "Drag Price, Speed, Condition match, Seller trust and Sustainability into your order and watch repick's AI match recompute live, swapping the top-pick listing as your weighting changes.",
};

export default function Page() {
  return <LandingShell />;
}
