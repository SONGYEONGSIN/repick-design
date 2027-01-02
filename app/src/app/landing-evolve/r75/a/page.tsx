import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "Proof Sheet — drop a photo, see the real payout",
  description:
    "Pick one of five sample photos and watch the condition grade, itemized deductions, and payout rebuild in real time, the same way they do for every repick listing.",
};

export default function Page() {
  return <LandingClient />;
}
