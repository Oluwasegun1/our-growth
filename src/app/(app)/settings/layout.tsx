import { PageHeader } from "@/components/shared/page-header";
import { SettingsNav } from "@/features/settings/settings-nav";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Manage your profile, appearance, notifications, privacy defaults, and account."
      />
      <SettingsNav />
      <div>{children}</div>
    </div>
  );
}
