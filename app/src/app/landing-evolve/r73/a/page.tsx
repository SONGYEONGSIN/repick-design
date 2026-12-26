import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "repick — graded resale, priced in the open",
  description:
    "AI-matched, condition-graded, seller-verified resale. Scrub the Lot 014 price-decay window yourself and watch the price, the discount and the remaining pool move together.",
};

export default function Page() {
  return <LandingClient />;
}
