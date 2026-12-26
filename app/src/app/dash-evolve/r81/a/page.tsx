import type { Metadata } from "next";
import CalibrateConsole from "./calibrate-console";

export const metadata: Metadata = {
  title: "Calibrate \u2014 Match Scoring Console",
  description:
    "Calibrate is repick's internal console for monitoring live AI match-scoring model variants: a fixed variant rail drives a shared calibration/volume chart and an independent ruling feed, with cross-widget tracing kept on its own axis from variant focus.",
};

export default function Page() {
  return <CalibrateConsole />;
}
