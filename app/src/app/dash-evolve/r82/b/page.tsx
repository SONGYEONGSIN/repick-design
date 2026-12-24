import type { Metadata } from "next";
import { WizardShell } from "./WizardShell";

export const metadata: Metadata = {
  title: "Hooksmith — New webhook endpoint",
  description:
    "Hooksmith's endpoint builder: an 8-step guided wizard for configuring outbound webhook delivery — trigger events, destination, authentication, payload shape, retries and filters — with a live flow-diagram preview, sample payload, and validation summary kept in sync at every step.",
};

export default function Page() {
  return <WizardShell />;
}
