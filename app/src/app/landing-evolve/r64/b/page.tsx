import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — Condition Compare",
  description:
    "Drag the divider over a jacket's seller photo and repick's own inspection photo and watch the Condition Match score, grade and price recompute live.",
};

export default function Page() {
  return <LandingShell />;
}
