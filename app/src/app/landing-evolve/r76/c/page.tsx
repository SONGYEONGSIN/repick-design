import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Tierline — name a number, see where it lands you",
  description:
    "A discrete $25-step standby-bid control for one graded listing: the same bid drives a fixed-history win-probability bar and a Bronze/Silver/Gold/Platinum reserve-tier ladder from one shared calculation.",
};

export default function Page() {
  return <LandingClient />;
}
