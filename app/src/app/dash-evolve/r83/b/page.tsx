import type { Metadata } from "next";
import SlipwayClient from "./SlipwayClient";

export const metadata: Metadata = {
  title: "Slipway — Infrastructure Change Control",
  description:
    "Slipway is a platform-engineering change-control console built around a six-lane kanban board (Proposed → Peer Review → Scheduled → Applying → Verified, plus a Reverted lane) with blast-radius risk scoring, keyboard-reachable move-between-stages menus, an environment filter that drives the board, stat strip and change log together, a pin-to-inspect detail panel, ephemeral per-lane throughput tooltips, a sortable/filterable change log, and a command palette.",
};

export default function Page() {
  return <SlipwayClient />;
}
