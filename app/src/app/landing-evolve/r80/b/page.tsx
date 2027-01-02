import type { Metadata } from "next";
import { Client } from "./Client";

export const metadata: Metadata = {
  title: "repick — Three taps, one real bike offer",
  description:
    "Tap through condition, issues, and urgency in a fixed quick-reply chat and watch repick compute your bike's payout live, from hero to checkout.",
};

export default function Page() {
  return <Client />;
}
