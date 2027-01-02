import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Regional — tap a region, see what it's worth there",
  description:
    "Seven fixed service regions, one hexagon map. Select a region to recompute its real average resale price, days-to-sell, and demand index for running shoes — the same numbers the closing call to action quotes back to you.",
};

export default function Page() {
  return <LandingClient />;
}
