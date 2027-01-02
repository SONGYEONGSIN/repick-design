import type { Metadata } from "next";
import LandingClient from "./LandingClient";

export const metadata: Metadata = {
  title: "repick — Rank the deals your way",
  description:
    "Drag four priority chips into your own order and watch repick's matched listings re-rank live, with the weighted math behind every score shown on request.",
};

export default function Page() {
  return <LandingClient />;
}
