import type { Metadata } from "next";
import HeadwaterClient from "./HeadwaterClient";

export const metadata: Metadata = {
  title: "Headwater — Multi-touch revenue attribution",
  description:
    "Headwater is a revenue-attribution console for B2B growth and RevOps teams. A single full-width Sankey is the dominant surface, tracing attributed pipeline from channel through campaign and deal stage to revenue tier under a first-touch / last-touch / linear model toggle. Clicking a node pins a narrow breakdown card; hovering or tab-focusing any node, ribbon, or table preview button separately drives an ephemeral 'live inspector' card that never touches the pinned card's state. The Sankey ships with its required fallback: the same source → target → value data as a sortable, fully keyboard-navigable table.",
};

export default function Page() {
  return <HeadwaterClient />;
}
