import type { Metadata } from "next";
import Client from "./Client";

export const metadata: Metadata = {
  title: "repick — Every listing, graded before you buy it",
  description:
    "Blend a device's condition from Like New to Heavy Wear on one continuous slider and watch repick's price, condition grade and discount recalculate live.",
};

export default function Page() {
  return <Client />;
}
