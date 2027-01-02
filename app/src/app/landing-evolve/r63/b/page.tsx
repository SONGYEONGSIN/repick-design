import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — Eligibility Flow",
  description:
    "Toggle condition-tolerance and turnaround tags and watch repick's live flow diagram re-filter all 96 catalog listings down to what's eligible for you.",
};

export default function Page() {
  return <LandingShell />;
}
