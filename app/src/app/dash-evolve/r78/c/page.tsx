import type { Metadata } from "next";
import SettingsClient from "./SettingsClient";

export const metadata: Metadata = {
  title: "Kestrel — Workspace settings",
  description:
    "Kestrel workspace settings: general profile, members and roles with an invite flow, billing and usage, integrations, and security — a conventional multi-section settings page.",
};

export default function Page() {
  return <SettingsClient />;
}
