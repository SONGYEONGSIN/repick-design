import type { Metadata } from "next";
import LandingClient from "./Client";

export const metadata: Metadata = {
  title: "Meshgrade — Secondhand, checked line by line",
  description:
    "Meshgrade runs every secondhand listing through a five-layer inspection sieve before it reaches you, and shows exactly which layers it passed.",
};

export default function Page() {
  return <LandingClient />;
}
