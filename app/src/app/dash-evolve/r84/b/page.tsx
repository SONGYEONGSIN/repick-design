import type { Metadata } from "next";
import CapacityConsole from "./CapacityConsole";

export const metadata: Metadata = {
  title: "Benchlight — Capacity Planning",
};

export default function Page() {
  return <CapacityConsole />;
}
