import type { Metadata } from "next";
import { Dashboard } from "./components/Dashboard";

export const metadata: Metadata = {
  title: "Pathlight — Conversion Funnel Console",
  description:
    "Pathlight is a PLG conversion-funnel console. A 5-stage trapezoid funnel is the page's hero, with a co-equal weekly cohort table beneath it — on mobile the table becomes a stacked card list so every stage count stays visible instead of being hidden behind a cramped row of headers.",
};

export default function Page() {
  return <Dashboard />;
}
