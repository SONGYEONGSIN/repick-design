import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "Rareform — the same four pairs, re-argued per buyer",
  description:
    "Rareform grades every pair once, then re-weights which reasoning — condition, rarity, margin, turnover — leads for each match depending on whether you're buying your first pair, collecting, or reselling.",
};

export default function Page() {
  return <LandingClient />;
}
