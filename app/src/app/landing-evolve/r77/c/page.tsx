import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "repick — secondhand that actually fits",
  description:
    "Answer two branching questions and repick narrows real resale listings to a personalized match — each one scored, condition-graded, and seller-verified before you ever see it.",
};

export default function Page() {
  return <LandingClient />;
}
