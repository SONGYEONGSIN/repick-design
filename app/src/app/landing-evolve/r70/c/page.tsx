import type { Metadata } from "next";
import Client from "./Client";

export const metadata: Metadata = {
  title: "repick — Eight cameras, four questions",
  description:
    "Answer four short questions and repick's intake narrows a fixed pool of verified camera bodies live, step by step, inside the hero itself.",
};

export default function Page() {
  return <Client />;
}
