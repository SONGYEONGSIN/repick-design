import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — The AI valuation memo for your secondhand gear",
  description:
    "Adjust three inspection controls and watch repick's AI-generated valuation memo — line items, grade, price, and verdict — recompute live, from hero to checkout.",
};

export default function Page() {
  return <Client />;
}
