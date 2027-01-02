import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — Verified resale pipeline",
  description:
    "Drag the verification ratchet to watch a repick listing earn its price confidence, stage by stage — and keep it, even when you pull back.",
};

export default function Page() {
  return <LandingShell />;
}
