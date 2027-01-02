import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — The diff ledger: what the seller said vs. what AI found",
  description:
    "Switch which two claims get compared — seller's listing, AI-verified condition, or 90 days of real market sales — and watch the discrepancy, the flag count, and the closing offer recompute live for one verified Omega Seamaster 300M.",
};

export default function Page() {
  return <Client />;
}
