import type { Metadata } from "next";
import LandingClient from "./LandingClient";

export const metadata: Metadata = {
  title: "repick — Live Auction Replay",
  description:
    "Scrub through the real, recorded bid history of a past repick auction — price, bidder count, and status snap between five fixed moments as you drag, proving the demand behind every sale.",
};

export default function Page() {
  return <LandingClient />;
}
