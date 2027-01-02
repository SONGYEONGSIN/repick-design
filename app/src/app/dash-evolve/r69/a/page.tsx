import type { Metadata } from "next";
import PatchbayClient from "./PatchbayClient";

export const metadata: Metadata = {
  title: "Patchbay — Workflow automation run console",
  description:
    "Patchbay is a workflow-automation run console. Its home view is a dominant, filterable live run feed with an independent workflow-health and incident-severity panel on the left and a pin-plus-hover run inspector on the right.",
};

export default function Page() {
  return <PatchbayClient />;
}
