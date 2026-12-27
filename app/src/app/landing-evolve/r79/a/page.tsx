import type { Metadata } from "next";
import Client from "./Client";

export const metadata: Metadata = {
  title: "Repick — Set your price, find the best match",
  description:
    "Move one slider to set your price cap and watch a ranked set of verified secondhand listings re-sort live to your top match.",
};

export default function Page() {
  return <Client />;
}
