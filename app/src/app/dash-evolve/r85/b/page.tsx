import type { Metadata } from "next";
import ProvenanceClient from "./ProvenanceClient";

export const metadata: Metadata = {
  title: "Provenance — Audit Trail Console",
  description:
    "Provenance is a compliance evidence console built around a single, dominant, strictly chronological timeline of audit-relevant actions — policy acknowledgements, access grants and revocations, retention deletions, and control tests — with inline expand-in-place evidence detail and a facet filter rail.",
};

export default function Page() {
  return <ProvenanceClient />;
}
