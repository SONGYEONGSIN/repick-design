import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Dockline — the calendar prices itself",
  description:
    "An interactive pickup/drop-off intake calendar: click any date on a live 30-day grid to see real slot availability, surge pricing, and the nearest fully open alternate date.",
};

export default function Page() {
  return <LandingClient />;
}
