import type { Metadata } from "next";
import SendrailClient from "./SendrailClient";

export const metadata: Metadata = {
  title: "Sendrail \u2014 Send calendar",
  description:
    "Sendrail is a multi-channel send-scheduling console for lifecycle and growth marketing teams. A full-width Gantt-style send calendar is the dominant surface: every email, push and SMS campaign as a row, its bar spanning the exact days it ships, with a solid line always marking today. Clicking a bar or table row pins a full detail card; hovering or keyboard-focusing any bar separately drives the deliverability strip at the top \u2014 an ephemeral, non-persistent readout that never touches the pinned card's state. The calendar ships with its required fallback: the same rows as a sortable, fully keyboard-navigable schedule table.",
};

export default function Page() {
  return <SendrailClient />;
}
