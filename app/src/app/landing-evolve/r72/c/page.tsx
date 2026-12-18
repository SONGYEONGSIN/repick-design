import type { Metadata } from "next";
import LandingClient from "./LandingClient";

export const metadata: Metadata = {
  title: "repick — the ledger that settles itself",
  description:
    "Set how many items you're trading in and buying on repick, and watch the running payout ledger update live, all the way to checkout.",
};

export default function Page() {
  return <LandingClient />;
}
