import type { Metadata } from "next";
import LandingShell from "./LandingShell";

export const metadata: Metadata = {
  title: "repick — Build-Your-Bundle Invoice",
  description:
    "Step a camera body's add-ons up or down and watch repick's live itemized invoice and bundle-discount savings bar recompute with every tap, all the way to checkout.",
};

export default function Page() {
  return <LandingShell />;
}
