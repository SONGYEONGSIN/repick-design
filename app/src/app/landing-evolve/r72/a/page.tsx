import type { Metadata } from "next";
import { LandingClient } from "./landing-client";

export const metadata: Metadata = {
  title: "repick — split a $2,000 kit budget across graded gear",
  description:
    "Drag the boundary on repick's budget bar across Camera Bodies, Lenses, and Field Accessories and watch which verified, condition-graded listings clear your split in real time.",
};

export default function Page() {
  return <LandingClient />;
}
