import type { Metadata } from "next";
import ArbiterConsole from "./arbiter-console";

export const metadata: Metadata = {
  title: "Arbiter \u2014 Match Model Console",
  description:
    "Arbiter is repick's internal console for monitoring live AI match-scoring model variants: a fixed model rail drives a shared calibration/distribution chart and an independent decision feed, with cross-widget highlighting kept on its own axis from model selection.",
};

export default function Page() {
  return <ArbiterConsole />;
}
