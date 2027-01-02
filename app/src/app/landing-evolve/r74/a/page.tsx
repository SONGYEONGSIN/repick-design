import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Gradeline — tag the flaw, see the price move",
  description:
    "Tap hotspots directly on a listed sneaker to flag condition defects. Every tag updates a live grade and a running price-adjustment total, the same math the closing call to action quotes back to you.",
};

export default function Page() {
  return <LandingClient />;
}
