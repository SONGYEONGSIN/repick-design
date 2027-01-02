import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "Triage — sort the fund into Pass, Consider, Buy",
  description:
    "Drag six fixed fund listings between three bins — Pass, Consider, Buy — and watch each bin's match average, savings average and blended grade recompute live.",
};

export default function Page() {
  return <LandingClient />;
}
