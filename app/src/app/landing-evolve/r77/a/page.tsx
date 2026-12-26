import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — Rank your priorities, see your match",
  description:
    "Drag five priorities into your own order — Price, Condition, Seller Trust, Shipping Speed, Match Accuracy — and watch four verified bikes re-rank live, with the exact reasoning behind every match score.",
};

export default function Page() {
  return <LandingClient />;
}
