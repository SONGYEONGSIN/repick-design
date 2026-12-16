import type { Metadata } from "next";
import LandingClient from "./ui";

export const metadata: Metadata = {
  title: "repick — Drag past the listing photo",
  description:
    "True Frame is a draggable before/after reveal: pull the handle from a seller's listing photo toward repick's own inspection shot of the same camera, and watch the condition grade and price recalculate live.",
};

export default function Page() {
  return <LandingClient />;
}
