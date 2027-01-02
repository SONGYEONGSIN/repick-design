import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — Verify six listings, watch the payout add up",
  description:
    "Tap into six real secondhand listings to reveal their before-and-after condition photos, AI grade, and authentication — then watch the average grade and total potential payout update live as you go.",
};

export default function Page() {
  return <Client />;
}
