import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — swipe six, calibrate your matches",
  description:
    "A six-card swipe deck with match reasoning, condition grade, seller verification, and discount on every piece. Accept or reject and watch your taste profile build live, then carry it through the rest of the page.",
};

export default function Page() {
  return <LandingClient />;
}
