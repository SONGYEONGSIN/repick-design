import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — check a few boxes, watch the best deal prove itself",
  description:
    "Check up to four graded e-bike listings on repick and compare price, range, condition grade, and seller verification side by side while a live value score recomputes.",
};

export default function Page() {
  return <LandingClient />;
}
