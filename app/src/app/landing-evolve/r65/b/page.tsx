import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — resale, scheduled to the hour",
  description:
    "Move the urgency dial and insurance toggle and watch repick's Inspect → Pack → Ship → Deliver plan, arrival date, and fee recompute live.",
};

export default function Page() {
  return <LandingClient />;
}
