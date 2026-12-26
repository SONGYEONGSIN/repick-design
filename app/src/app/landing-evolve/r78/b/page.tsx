import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — watch the price get built, stage by stage",
  description:
    "A drag-to-scrub pricing trail: move between Listed, Inspected, Graded, Priced and Verified and watch a live waterfall chart rebuild the final buyer price, dollar by dollar, including the corrections that go down.",
};

export default function Page() {
  return <Client />;
}
