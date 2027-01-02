import type { Metadata } from "next";
import { RoutehiveConsole } from "./RoutehiveConsole";

export const metadata: Metadata = {
  title: "Routehive — Operations console",
  description:
    "Routehive is a last-mile delivery dispatch console: a generative hex-grid territory map drives a live fleet rail and a per-vehicle inspector, kept in sync by selection across all three panes.",
};

export default function Page() {
  return <RoutehiveConsole />;
}
