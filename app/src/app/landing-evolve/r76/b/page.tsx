import type { Metadata } from "next";
import LandingClient from "./landing-client";

export const metadata: Metadata = {
  title: "Latchwell — tap a listing, see what was checked",
  description:
    "One seller, five verified watches, drawn as a trust network. Select any listing node to open its match percentage, condition grade, verification badge, and discount — plus the exact checklist behind its trust weight.",
};

export default function Page() {
  return <LandingClient />;
}
