import type { Metadata } from "next";
import Dashboard from "./dashboard";

export const metadata: Metadata = {
  title: "Tern — Escalation feed",
  description: "A trust & safety operations console for a payments platform: a live escalation feed with queue summary and case-detail side panels.",
};

export default function Page() {
  return <Dashboard />;
}
