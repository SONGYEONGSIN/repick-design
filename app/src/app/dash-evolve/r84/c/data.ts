// Deterministic dummy data for the Baleworks vendor-contract console.
// No Math.random / Date.now / new Date anywhere — every date, score and total below is a fixed
// literal so repeated renders (and the gate's static scans) always see the same numbers.

export type VendorStatus = "active" | "expiring" | "lapsed";
export type ShipmentGrade = "A" | "B" | "C";
export type ShipmentStatus = "cleared" | "pending" | "rejected";

export interface QualityPoint {
  label: string;
  score: number;
}

export interface Shipment {
  id: string;
  lotCode: string;
  receivedDate: string;
  units: number;
  grade: ShipmentGrade;
  status: ShipmentStatus;
}

export interface Contact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  location: string;
  status: VendorStatus;
  renewalDate: string;
  daysToRenewal: number;
  paymentTerms: string;
  contractValue: number;
  minLotSize: number;
  leadTimeDays: number;
  currentQualityScore: number;
  onTimeRate: number;
  contact: Contact;
  quality90d: QualityPoint[];
  quality1y: QualityPoint[];
  shipments: Shipment[];
}

const LABELS_90D = ["Sep 29", "Oct 13", "Oct 27", "Nov 10", "Nov 24", "Dec 8", "Dec 22"];
const LABELS_1Y = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pts(scores: number[], labels: string[]): QualityPoint[] {
  return scores.map((score, i) => ({ label: labels[i], score }));
}

export const VENDORS: Vendor[] = [
  {
    id: "northbound",
    name: "Northbound Textiles Co.",
    category: "Outerwear & Denim Lots",
    location: "Busan, KR",
    status: "active",
    renewalDate: "May 18, 2027",
    daysToRenewal: 142,
    paymentTerms: "Net 30",
    contractValue: 486000,
    minLotSize: 600,
    leadTimeDays: 12,
    currentQualityScore: 91,
    onTimeRate: 0.97,
    contact: {
      name: "Mina Soto",
      role: "Key Account Manager",
      email: "mina.soto@northboundtextiles.com",
      phone: "+82 51 555 0142",
    },
    quality90d: pts([84, 86, 85, 88, 89, 90, 91], LABELS_90D),
    quality1y: pts([80, 81, 83, 82, 84, 85, 86, 87, 88, 89, 90, 91], LABELS_1Y),
    shipments: [
      { id: "LOT-5188", lotCode: "LOT-5188", receivedDate: "Dec 21, 2026", units: 620, grade: "A", status: "cleared" },
      { id: "LOT-5134", lotCode: "LOT-5134", receivedDate: "Dec 7, 2026", units: 580, grade: "A", status: "cleared" },
      { id: "LOT-5071", lotCode: "LOT-5071", receivedDate: "Nov 23, 2026", units: 605, grade: "B", status: "cleared" },
      { id: "LOT-5009", lotCode: "LOT-5009", receivedDate: "Nov 9, 2026", units: 540, grade: "A", status: "pending" },
    ],
  },
  {
    id: "alderway",
    name: "Alderway Consignment Group",
    category: "Designer Apparel Consignment",
    location: "Los Angeles, US",
    status: "expiring",
    renewalDate: "Feb 2, 2027",
    daysToRenewal: 37,
    paymentTerms: "Net 45",
    contractValue: 612000,
    minLotSize: 150,
    leadTimeDays: 9,
    currentQualityScore: 88,
    onTimeRate: 0.93,
    contact: {
      name: "Dana Ferro",
      role: "Partnerships Lead",
      email: "dana.ferro@alderwayconsign.com",
      phone: "+1 213 555 0176",
    },
    quality90d: pts([83, 84, 86, 85, 87, 88, 88], LABELS_90D),
    quality1y: pts([78, 79, 80, 82, 83, 84, 85, 86, 86, 87, 87, 88], LABELS_1Y),
    shipments: [
      { id: "LOT-4410", lotCode: "LOT-4410", receivedDate: "Dec 19, 2026", units: 140, grade: "A", status: "cleared" },
      { id: "LOT-4382", lotCode: "LOT-4382", receivedDate: "Dec 2, 2026", units: 165, grade: "A", status: "cleared" },
      { id: "LOT-4347", lotCode: "LOT-4347", receivedDate: "Nov 17, 2026", units: 128, grade: "B", status: "cleared" },
      { id: "LOT-4301", lotCode: "LOT-4301", receivedDate: "Nov 1, 2026", units: 152, grade: "A", status: "pending" },
    ],
  },
  {
    id: "pelham",
    name: "Pelham Surplus Trading",
    category: "Mixed Apparel Surplus",
    location: "Manchester, UK",
    status: "lapsed",
    renewalDate: "Nov 30, 2026",
    daysToRenewal: -27,
    paymentTerms: "Net 60",
    contractValue: 268000,
    minLotSize: 900,
    leadTimeDays: 18,
    currentQualityScore: 58,
    onTimeRate: 0.71,
    contact: {
      name: "Owen Pratt",
      role: "Trade Desk Lead",
      email: "owen.pratt@pelhamsurplus.co.uk",
      phone: "+44 161 555 0133",
    },
    quality90d: pts([70, 68, 66, 63, 61, 59, 58], LABELS_90D),
    quality1y: pts([75, 74, 72, 70, 69, 67, 66, 64, 62, 61, 59, 58], LABELS_1Y),
    shipments: [
      { id: "LOT-3390", lotCode: "LOT-3390", receivedDate: "Nov 28, 2026", units: 910, grade: "C", status: "rejected" },
      { id: "LOT-3351", lotCode: "LOT-3351", receivedDate: "Nov 14, 2026", units: 880, grade: "B", status: "cleared" },
      { id: "LOT-3312", lotCode: "LOT-3312", receivedDate: "Oct 31, 2026", units: 940, grade: "C", status: "rejected" },
      { id: "LOT-3277", lotCode: "LOT-3277", receivedDate: "Oct 17, 2026", units: 865, grade: "B", status: "cleared" },
    ],
  },
  {
    id: "kestrel",
    name: "Kestrel Resale Partners",
    category: "Footwear Lots",
    location: "Toronto, CA",
    status: "active",
    renewalDate: "Sep 9, 2027",
    daysToRenewal: 256,
    paymentTerms: "Net 30",
    contractValue: 354000,
    minLotSize: 400,
    leadTimeDays: 10,
    currentQualityScore: 85,
    onTimeRate: 0.95,
    contact: {
      name: "Priya Nandan",
      role: "Sourcing Manager",
      email: "priya.nandan@kestrelresale.ca",
      phone: "+1 416 555 0198",
    },
    quality90d: pts([80, 81, 82, 83, 84, 84, 85], LABELS_90D),
    quality1y: pts([76, 77, 78, 79, 80, 81, 82, 82, 83, 84, 84, 85], LABELS_1Y),
    shipments: [
      { id: "LOT-6021", lotCode: "LOT-6021", receivedDate: "Dec 20, 2026", units: 410, grade: "A", status: "cleared" },
      { id: "LOT-5988", lotCode: "LOT-5988", receivedDate: "Dec 6, 2026", units: 395, grade: "B", status: "cleared" },
      { id: "LOT-5944", lotCode: "LOT-5944", receivedDate: "Nov 22, 2026", units: 420, grade: "A", status: "cleared" },
      { id: "LOT-5903", lotCode: "LOT-5903", receivedDate: "Nov 8, 2026", units: 388, grade: "A", status: "pending" },
    ],
  },
  {
    id: "saltmark",
    name: "Saltmark Wholesale",
    category: "Vintage & Denim",
    location: "Rotterdam, NL",
    status: "active",
    renewalDate: "Jul 21, 2027",
    daysToRenewal: 206,
    paymentTerms: "Net 30",
    contractValue: 298000,
    minLotSize: 500,
    leadTimeDays: 14,
    currentQualityScore: 82,
    onTimeRate: 0.9,
    contact: {
      name: "Joris Vanden",
      role: "Account Director",
      email: "joris.vanden@saltmarkwholesale.nl",
      phone: "+31 10 555 0187",
    },
    quality90d: pts([81, 82, 80, 83, 81, 82, 82], LABELS_90D),
    quality1y: pts([79, 80, 81, 80, 82, 81, 83, 82, 81, 83, 82, 82], LABELS_1Y),
    shipments: [
      { id: "LOT-2811", lotCode: "LOT-2811", receivedDate: "Dec 17, 2026", units: 510, grade: "B", status: "cleared" },
      { id: "LOT-2775", lotCode: "LOT-2775", receivedDate: "Dec 3, 2026", units: 485, grade: "A", status: "cleared" },
      { id: "LOT-2730", lotCode: "LOT-2730", receivedDate: "Nov 19, 2026", units: 520, grade: "B", status: "cleared" },
      { id: "LOT-2688", lotCode: "LOT-2688", receivedDate: "Nov 5, 2026", units: 470, grade: "B", status: "pending" },
    ],
  },
  {
    id: "birchfield",
    name: "Birchfield Liquidators",
    category: "Mixed Lots (Overstock)",
    location: "Chicago, US",
    status: "lapsed",
    renewalDate: "Oct 14, 2026",
    daysToRenewal: -74,
    paymentTerms: "Net 60",
    contractValue: 195000,
    minLotSize: 1200,
    leadTimeDays: 21,
    currentQualityScore: 61,
    onTimeRate: 0.68,
    contact: {
      name: "Rosa Kaminski",
      role: "Liquidation Lead",
      email: "rosa.kaminski@birchfieldliq.com",
      phone: "+1 312 555 0145",
    },
    quality90d: pts([70, 68, 66, 64, 63, 62, 61], LABELS_90D),
    quality1y: pts([78, 75, 73, 71, 70, 68, 67, 65, 64, 63, 62, 61], LABELS_1Y),
    shipments: [
      { id: "LOT-1942", lotCode: "LOT-1942", receivedDate: "Oct 12, 2026", units: 1180, grade: "C", status: "rejected" },
      { id: "LOT-1901", lotCode: "LOT-1901", receivedDate: "Sep 28, 2026", units: 1250, grade: "C", status: "cleared" },
      { id: "LOT-1860", lotCode: "LOT-1860", receivedDate: "Sep 14, 2026", units: 1190, grade: "B", status: "cleared" },
      { id: "LOT-1822", lotCode: "LOT-1822", receivedDate: "Aug 31, 2026", units: 1225, grade: "C", status: "rejected" },
    ],
  },
  {
    id: "onyx",
    name: "Onyx Trade Collective",
    category: "Streetwear Consignment",
    location: "Seoul, KR",
    status: "active",
    renewalDate: "Apr 3, 2027",
    daysToRenewal: 97,
    paymentTerms: "Net 30",
    contractValue: 441000,
    minLotSize: 300,
    leadTimeDays: 8,
    currentQualityScore: 88,
    onTimeRate: 0.98,
    contact: {
      name: "Eunji Park",
      role: "Vendor Relations",
      email: "eunji.park@onyxtrade.kr",
      phone: "+82 2 555 0119",
    },
    quality90d: pts([78, 80, 82, 84, 85, 86, 88], LABELS_90D),
    quality1y: pts([70, 72, 74, 76, 78, 80, 81, 83, 84, 85, 86, 88], LABELS_1Y),
    shipments: [
      { id: "LOT-7710", lotCode: "LOT-7710", receivedDate: "Dec 22, 2026", units: 305, grade: "A", status: "cleared" },
      { id: "LOT-7682", lotCode: "LOT-7682", receivedDate: "Dec 8, 2026", units: 290, grade: "A", status: "cleared" },
      { id: "LOT-7651", lotCode: "LOT-7651", receivedDate: "Nov 24, 2026", units: 312, grade: "A", status: "cleared" },
      { id: "LOT-7619", lotCode: "LOT-7619", receivedDate: "Nov 10, 2026", units: 298, grade: "B", status: "cleared" },
    ],
  },
  {
    id: "dunmore",
    name: "Dunmore Textile Exchange",
    category: "Knitwear & Basics",
    location: "Leeds, UK",
    status: "expiring",
    renewalDate: "Jan 19, 2027",
    daysToRenewal: 23,
    paymentTerms: "Net 45",
    contractValue: 227000,
    minLotSize: 700,
    leadTimeDays: 15,
    currentQualityScore: 74,
    onTimeRate: 0.84,
    contact: {
      name: "Callum Reese",
      role: "Supply Coordinator",
      email: "callum.reese@dunmoretextile.co.uk",
      phone: "+44 113 555 0162",
    },
    quality90d: pts([79, 78, 77, 76, 75, 75, 74], LABELS_90D),
    quality1y: pts([82, 81, 80, 79, 78, 77, 77, 76, 75, 75, 74, 74], LABELS_1Y),
    shipments: [
      { id: "LOT-8830", lotCode: "LOT-8830", receivedDate: "Dec 15, 2026", units: 690, grade: "B", status: "cleared" },
      { id: "LOT-8795", lotCode: "LOT-8795", receivedDate: "Dec 1, 2026", units: 715, grade: "B", status: "cleared" },
      { id: "LOT-8751", lotCode: "LOT-8751", receivedDate: "Nov 17, 2026", units: 680, grade: "C", status: "pending" },
      { id: "LOT-8710", lotCode: "LOT-8710", receivedDate: "Nov 3, 2026", units: 702, grade: "B", status: "cleared" },
    ],
  },
  {
    id: "faircrest",
    name: "Faircrest Apparel Supply",
    category: "Kidswear Lots",
    location: "Melbourne, AU",
    status: "active",
    renewalDate: "Jun 30, 2027",
    daysToRenewal: 185,
    paymentTerms: "Net 30",
    contractValue: 168000,
    minLotSize: 350,
    leadTimeDays: 11,
    currentQualityScore: 79,
    onTimeRate: 0.89,
    contact: {
      name: "Liam Foster",
      role: "Regional Buyer",
      email: "liam.foster@faircrestapparel.com.au",
      phone: "+61 3 555 0154",
    },
    quality90d: pts([76, 77, 78, 77, 78, 79, 79], LABELS_90D),
    quality1y: pts([73, 74, 75, 76, 76, 77, 77, 78, 78, 79, 79, 79], LABELS_1Y),
    shipments: [
      { id: "LOT-9140", lotCode: "LOT-9140", receivedDate: "Dec 16, 2026", units: 340, grade: "B", status: "cleared" },
      { id: "LOT-9108", lotCode: "LOT-9108", receivedDate: "Dec 2, 2026", units: 355, grade: "A", status: "cleared" },
      { id: "LOT-9071", lotCode: "LOT-9071", receivedDate: "Nov 18, 2026", units: 330, grade: "B", status: "cleared" },
      { id: "LOT-9033", lotCode: "LOT-9033", receivedDate: "Nov 4, 2026", units: 362, grade: "B", status: "pending" },
    ],
  },
];

export function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const statusCopy: Record<VendorStatus, { label: string }> = {
  active: { label: "Active" },
  expiring: { label: "Expiring soon" },
  lapsed: { label: "Lapsed" },
};

export const shipmentStatusCopy: Record<ShipmentStatus, { label: string }> = {
  cleared: { label: "Cleared" },
  pending: { label: "Pending" },
  rejected: { label: "Rejected" },
};

// Aggregate stats — always derived from VENDORS so totals reconcile with the rows that back them.
export function computeFleetStats() {
  const activeCount = VENDORS.filter((v) => v.status === "active").length;
  const expiringCount = VENDORS.filter((v) => v.status === "expiring").length;
  const lapsedCount = VENDORS.filter((v) => v.status === "lapsed").length;
  const openContractValue = VENDORS.filter((v) => v.status !== "lapsed").reduce((sum, v) => sum + v.contractValue, 0);
  const avgQuality = Math.round(VENDORS.reduce((sum, v) => sum + v.currentQualityScore, 0) / VENDORS.length);
  return { activeCount, expiringCount, lapsedCount, openContractValue, avgQuality, totalCount: VENDORS.length };
}

export const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const compactCurrencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const numberFormat = new Intl.NumberFormat("en-US");

export const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});
