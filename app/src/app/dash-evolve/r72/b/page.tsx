import type { Metadata } from "next";
import BylineConsole from "./lib/BylineConsole";

export const metadata: Metadata = {
  title: "Byline — Editorial Operations Console",
  description:
    "Byline is a content/editorial-operations console. A full month calendar is the page's dominant surface (70% width), with a narrower draft-pipeline rail (Idea/Writing/Review lanes) beside it. Dragging a backlog card onto a calendar day schedules it and recomputes that week's per-channel publish velocity; dragging a scheduled post between days reschedules it and updates the overdue count; dragging a card between pipeline lanes recomputes lane counts and the owner workload tally; a keyboard-reachable Advance button mirrors every drag; clicking a day opens a scoped day-lineup panel without touching the KPI strip or the pipeline rail.",
};

export default function Page() {
  return <BylineConsole />;
}
