import type { Metadata } from "next";
import ShelfpointClient from "./ShelfpointClient";

export const metadata: Metadata = {
  title: "Shelfpoint — SKU inventory console",
  description:
    "Shelfpoint is a SKU-level inventory & replenishment console for multi-warehouse retail ops. Its home view pairs a searchable, sortable SKU queue with a pinned-selection detail pane showing stock trend, warehouse location breakdown and vendor reorder status.",
};

export default function Page() {
  return <ShelfpointClient />;
}
