import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — Pin two, see the better deal",
  description:
    "Pin any two secondhand listings and repick lines up price, condition grade, seller verification, and resale value side by side with a live winner.",
};

export default function Page() {
  return <Client />;
}
