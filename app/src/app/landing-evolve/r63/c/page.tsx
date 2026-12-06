import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — 30-Day Price Heatmap",
  description:
    "Switch on the seller-verification, original-packaging and no-visible-wear criteria you require and watch repick recolor 30 real recorded days for this listing, with the pass rate and lowest qualifying price recomputing live.",
};

export default function Page() {
  return <LandingShell />;
}
