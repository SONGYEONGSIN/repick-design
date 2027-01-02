import type { Metadata } from "next";
import MusterClient from "./MusterClient";

export const metadata: Metadata = {
  title: "Muster — Incident Command",
  description:
    "Muster is an on-call incident-response console. A sortable, filterable incident list rail drives a wide detail pane (severity, status, alerts, timeline, postmortem) in a Linear-style master-detail layout. Pinning a linked alert updates only a small pinned-alert card that survives switching incidents; hovering a row in the list only drives an ephemeral preview pill in the topbar that clears on mouseleave — two independently-scoped reactions, never sharing state.",
};

export default function Page() {
  return <MusterClient />;
}
