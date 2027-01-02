import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — See exactly which listings clear every check",
  description:
    "A live three-circle Venn diagram of condition-verified, fair-price, and ships-in-48h checks, with real listings placed in the actual overlap they belong to.",
};

export default function Page() {
  return <Client />;
}
