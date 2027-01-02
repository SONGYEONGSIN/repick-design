import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Repick — Sneaker resale that filters itself",
  description:
    "Set your dealbreakers, watch a real pool of sneaker listings shrink, and ship only the pairs that survive every rule.",
};

export default function Page() {
  return <LandingClient />;
}
