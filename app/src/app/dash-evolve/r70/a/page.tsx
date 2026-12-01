import type { Metadata } from "next";
import ProbityClient from "./ProbityClient";

export const metadata: Metadata = {
  title: "Probity — Expense audit console",
  description:
    "Probity is an expense-audit review console for finance and compliance teams. A searchable, sortable queue of flagged employee expense reports sits beside a detail pane showing line items, a violation-history trend chart with a confidence band, and a box plot comparing the submitter's spend to their department peer group.",
};

export default function Page() {
  return <ProbityClient />;
}
