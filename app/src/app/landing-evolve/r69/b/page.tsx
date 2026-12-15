import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — verified outdoor gear, priced against new",
  description:
    "Flip the buy-new / buy-it-here switch and watch repick's verified resale prices, total savings, and avoided production footprint recompute live across three graded picks.",
};

export default function Page() {
  return <LandingClient />;
}
