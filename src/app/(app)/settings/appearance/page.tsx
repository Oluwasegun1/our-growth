import type { Metadata } from "next";
import { AppearancePanel } from "@/features/settings/appearance-panel";

export const metadata: Metadata = {
  title: "Appearance settings",
};

export default function AppearanceSettingsPage() {
  return <AppearancePanel />;
}
