import type { Metadata } from "next";
import { LandingClient } from "./LandingClient";

export const metadata: Metadata = {
  title: "Switchback — field-graded resale for technical outdoor gear",
  description:
    "Switchback grades, verifies, and prices used packs, shells, insulation, and sleep systems by what they still do — not what they used to cost.",
};

export default function Page() {
  return (
    <div className="bg-white">
      <LandingClient />
    </div>
  );
}
