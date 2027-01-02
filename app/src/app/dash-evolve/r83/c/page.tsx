import type { Metadata } from "next";
import { DriftConsole } from "./DriftConsole";

export const metadata: Metadata = {
  title: "Quantile — Feature drift monitor",
  description:
    "Quantile is a data-quality monitoring console for ML-ops teams. A grid of generative box plots tracks the current-window distribution of every production model input feature against its training-window baseline, with a pinned-feature detail panel and a sortable, filterable drift table.",
};

export default function Page() {
  return <DriftConsole />;
}
