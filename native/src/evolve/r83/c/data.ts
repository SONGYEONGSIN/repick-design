// native/src/evolve/r83/c/data.ts
//
// Deterministic dummy data for CustomsDocumentStatusScreen. No
// Math.random / Date.now / argument-less new Date() anywhere — every date
// label below is a fixed, pre-formatted string.

export type DocumentStatus = "missing" | "uploaded" | "verified";

export type CustomsDocument = {
  id: string;
  /** Document type name, e.g. "Commercial Invoice". */
  name: string;
  /** One line explaining what the document is for. */
  purpose: string;
  status: DocumentStatus;
  /** True when this document is only required because of something specific
   * about the shipment's contents (e.g. a built-in battery) rather than
   * being required on every cross-border leg. */
  conditionallyRequired: boolean;
  conditionReason?: string;
  fileName?: string;
  fileSizeLabel?: string;
  /** Fixed label for when the file was uploaded or verified — never a live
   * timestamp. */
  statusDateLabel?: string;
  /** Present only once a broker has signed off on the document. */
  verifiedByLabel?: string;
  /** Mutated by the batch "Download" action — a record that the file was
   * actually fetched, not just a transient toast. */
  lastDownloadedLabel?: string;
  /** Mutated by the batch "Resend to broker" action — a record that the
   * file was actually handed to the broker queue again. */
  lastSentToBrokerLabel?: string;
};

export const shipmentLeg = {
  legLabel: "Leg 2 of 3",
  destinationCity: "Berlin",
  destinationCountry: "Germany",
  carrier: "DHL Express Worldwide",
  itemTitle: "Vintage Metz 45 CT-1 Flash Unit (with battery pack)",
};

export const INITIAL_DOCUMENTS: readonly CustomsDocument[] = [
  {
    id: "doc-invoice",
    name: "Commercial Invoice",
    purpose: "Itemized sale value used to assess duty at the border.",
    status: "verified",
    conditionallyRequired: false,
    fileName: "commercial-invoice.pdf",
    fileSizeLabel: "184 KB",
    statusDateLabel: "Dec 29",
    verifiedByLabel: "ClearPath Customs Brokers",
  },
  {
    id: "doc-origin",
    name: "Certificate of Origin",
    purpose: "Confirms the country where the item was manufactured.",
    status: "uploaded",
    conditionallyRequired: false,
    fileName: "origin-cert-scan.pdf",
    fileSizeLabel: "96 KB",
    statusDateLabel: "Dec 30",
  },
  {
    id: "doc-hs-code",
    name: "HS Code Declaration",
    purpose: "Tariff classification code for the camera flash unit.",
    status: "uploaded",
    conditionallyRequired: false,
    fileName: "hs-code-declaration.pdf",
    fileSizeLabel: "52 KB",
    statusDateLabel: "Dec 30",
  },
  {
    id: "doc-battery",
    name: "Lithium Battery Safety Disclosure",
    purpose: "UN 38.3 test summary for the flash unit's battery pack.",
    status: "missing",
    conditionallyRequired: true,
    conditionReason: "Required because this shipment includes a built-in lithium battery pack.",
  },
  {
    id: "doc-packing-list",
    name: "Packing List",
    purpose: "Line-by-line contents and weights for the customs officer.",
    status: "verified",
    conditionallyRequired: false,
    fileName: "packing-list.pdf",
    fileSizeLabel: "41 KB",
    statusDateLabel: "Dec 28",
    verifiedByLabel: "ClearPath Customs Brokers",
  },
] as const;

export function pluralDocuments(count: number): string {
  return count === 1 ? "document" : "documents";
}

export function statusLabel(status: DocumentStatus): string {
  if (status === "missing") return "Missing";
  if (status === "uploaded") return "Awaiting review";
  return "Verified";
}

/** A document has a real file attached — eligible for the batch download action. */
export function hasFile(doc: CustomsDocument): boolean {
  return doc.status === "uploaded" || doc.status === "verified";
}

/** A document has a file but hasn't cleared broker review yet — eligible for
 * the batch resend-to-broker action. Already-verified documents don't need
 * resending, and a missing document has nothing to send. */
export function awaitingBrokerReview(doc: CustomsDocument): boolean {
  return doc.status === "uploaded";
}
