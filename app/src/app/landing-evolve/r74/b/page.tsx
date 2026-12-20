import type { Metadata } from "next";
import { LandingClient } from "./LandingClient";

export const metadata: Metadata = {
  title: "Floorline — set your trust floor",
  description:
    "A rotary trust-threshold dial that live-filters a seller leaderboard: drag the floor, watch who still clears it.",
};

export default function Page() {
  return <LandingClient />;
}
