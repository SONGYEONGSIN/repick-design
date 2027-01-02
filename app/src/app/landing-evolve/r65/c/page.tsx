import type { Metadata } from "next";
import LandingClient from "./LandingClient";

export const metadata: Metadata = {
  title: "repick — Common Ground",
  description:
    "Pick your filters, adjust a friend's saved search, and watch a live two-circle overlap diagram resolve against real repick listings — unique to you, shared, and unique to them.",
};

export default function Page() {
  return <LandingClient />;
}
