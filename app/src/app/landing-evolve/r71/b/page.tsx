import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — swipe to build your shortlist",
  description:
    "Swipe through seven graded repick listings and watch a live tray total their combined price, average condition and savings versus retail as you decide.",
};

export default function Page() {
  return <LandingClient />;
}
