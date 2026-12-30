import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — Drag to the price that matches your patience",
  description:
    "Drag one puck across a speed-versus-discount pad and repick recomputes, live, the days-to-sell and net payout for a single verified Sony a7 III listing.",
};

export default function Page() {
  return <Client />;
}
