import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — See how many verified sellers are already within reach",
  description:
    "Drag the coverage radius on repick's live map to see how many AI-verified, condition-graded sellers sit nearby, and watch the average match score and discount vs. new update with it.",
};

export default function Page() {
  return <Client />;
}
