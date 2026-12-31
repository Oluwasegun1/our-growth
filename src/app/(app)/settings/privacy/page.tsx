import type { Metadata } from "next";
import { PrivacyPanel } from "@/features/settings/privacy-panel";

export const metadata: Metadata = {
  title: "Privacy settings",
};

export default function PrivacySettingsPage() {
  return <PrivacyPanel />;
}
