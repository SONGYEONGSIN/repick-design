import type { Metadata } from "next";
import { NucleusApp } from "./NucleusApp";

export const metadata: Metadata = {
  title: "Nucleus — Workspace home",
  description:
    "Nucleus is a hub-and-spoke workspace home: a compact revenue hero, a live-data grid of Payments, Team, Projects, Reports, Integrations, Automations, Support and Billing module cards, and a recent-activity strip.",
};

export default function Page() {
  return <NucleusApp />;
}
