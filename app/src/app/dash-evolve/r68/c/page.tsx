import type { Metadata } from "next";
import { TarnClient } from "./TarnClient";

export const metadata: Metadata = {
  title: "Tarn — Reliability overview",
  description:
    "Tarn is an SRE reliability console. Its home view leads with one composite SLO-attainment figure and four inline movement stats, then a per-service bullet-gauge SLO grid feeding an incidents panel, and a sortable service directory table — deliberately no single dominant chart.",
};

export default function Page() {
  return <TarnClient />;
}
