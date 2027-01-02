import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick Fairmark \u2014 drag through a year of price history",
  description:
    "Drag the scrubber across a year of price-drop history and watch the fair-price verdict, its confidence range, and the comparable-sales count recompute for that exact month \u2014 on one verified Tudor Black Bay 58.",
};

export default function Page() {
  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white">
      <Client />
    </div>
  );
}
