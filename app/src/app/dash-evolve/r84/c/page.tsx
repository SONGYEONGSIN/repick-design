import type { Metadata } from "next";
import { DashboardShell } from "./DashboardShell";

export const metadata: Metadata = {
  title: "Baleworks — Vendor Contracts",
  description: "Vendor and supplier-contract management console for repick's sourcing team.",
};

export default function Page() {
  return <DashboardShell />;
}
