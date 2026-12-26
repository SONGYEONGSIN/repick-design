import type { Metadata } from "next";
import { NorthlightReport } from "./NorthlightReport";

export const metadata: Metadata = {
  title: "Northlight — Account health review",
  description:
    "Northlight is a customer success console. Its per-account health review reads as one continuous report — summary, an inline health gauge, a recent-signals timeline, a sortable risk-factor list, and recommended actions — rather than a dashboard grid.",
};

export default function Page() {
  return <NorthlightReport />;
}
