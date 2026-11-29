import type { Metadata } from "next";
import TidelineClient from "./TidelineClient";

export const metadata: Metadata = {
  title: "Tideline — Content calendar",
  description:
    "Tideline is a content calendar and publishing queue for marketing teams. Its home view is a full month calendar of every post, email and video across the Birchwood Coffee Co. workspace, with a kanban board as an alternate protagonist view, a pipeline snapshot panel, an independently scoped pinned-detail panel, and a sortable content library table.",
};

export default function Page() {
  return <TidelineClient />;
}
