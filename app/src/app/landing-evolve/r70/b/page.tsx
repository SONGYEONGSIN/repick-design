import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — verified furniture, graded at the hub nearest you",
  description:
    "Pick one of six inspection hubs on repick's hub diagram and watch shipping time, verified stock, and local pickup discount recompute live across four graded furniture pieces.",
};

export default function Page() {
  return <LandingClient />;
}
