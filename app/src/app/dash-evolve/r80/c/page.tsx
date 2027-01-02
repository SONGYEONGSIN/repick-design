import type { Metadata } from "next";
import { GradelineApp } from "./GradelineApp";

export const metadata: Metadata = {
  title: "Gradeline — Hub Operations Overview",
  description:
    "Gradeline is repick's internal processing-hub operations console — a bento mosaic of intake, authentication, grading, photography, listing and returns signals with no single dominant chart.",
};

export default function Page() {
  return <GradelineApp />;
}
