import type { Metadata } from "next";
import Client from "./Client";

export const metadata: Metadata = {
  title: "repick — graded resale, matched by AI",
  description:
    "Drag one divider between two graded listings and watch the value verdict recompute as each side earns more of its own proof.",
};

export default function Page() {
  return <Client />;
}
