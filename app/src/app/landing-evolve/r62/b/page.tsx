import type { Metadata } from "next";

import Client from "./Client";

export const metadata: Metadata = {
  title: "repick — Range Finder",
  description:
    "Two independent, continuous dual-handle brushes -- a price range and a battery-health range -- reshape a live histogram, a match count, and a 2-card preview strip of repick's AI-matched, condition-graded, seller-verified resale listings.",
};

export default function Page() {
  return <Client />;
}
