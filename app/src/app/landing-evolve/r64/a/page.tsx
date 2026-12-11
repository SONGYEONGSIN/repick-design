import type { Metadata } from "next";

import Client from "./Client";

export const metadata: Metadata = {
  title: "Repick — Tap the checklist, see what qualifies",
  description:
    "Open any of five trust checks, in any order, and watch a live trust score — and which secondhand listings qualify for buyer protection — change in real time.",
};

export default function Page() {
  return <Client />;
}
