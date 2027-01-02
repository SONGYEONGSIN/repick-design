import type { Metadata } from "next";
import LandingClient from "./Client";

export const metadata: Metadata = {
  title: "repick — Search the catalog, see your match live",
  description:
    "Type a keyword — a brand, a material, a word like \"vintage\" or \"waterproof\" — and watch repick's catalog re-rank in real time, down to the single best match.",
};

export default function Page() {
  return <LandingClient />;
}
