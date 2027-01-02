import type { Metadata } from "next";
import CrewdeckClient from "./CrewdeckClient";

export const metadata: Metadata = {
  title: "Crewdeck — Dispatch Console",
  description:
    "Crewdeck is a field-service dispatch console. A technician-column time grid is today's page centerpiece, with a one-click switch to a status kanban board — pinning a job from either view (or the jobs table) only updates a narrow pinned-job card, while hovering a technician in the roster drives its own momentary snapshot on the schedule grid that clears the instant you look away.",
};

export default function Page() {
  return <CrewdeckClient />;
}
