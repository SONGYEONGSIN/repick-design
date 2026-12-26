import type { Metadata } from "next";
import LandingExperience from "./_components/LandingExperience";

export const metadata: Metadata = {
  title: "Union Cycles — condition ledger",
  description:
    "Grade a decommissioned CB-3 Cargo across four checks and watch it plot against the fleet batch average on a live radar chart.",
};

export default function Page() {
  return (
    <main className="min-h-dvh bg-[#0b0b0f] text-zinc-50">
      <LandingExperience />
    </main>
  );
}
