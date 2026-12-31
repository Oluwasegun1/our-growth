import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Notification settings",
};

export default function NotificationSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Notifications</CardTitle>
          <Badge variant="outline">Placeholder</Badge>
        </div>
        <CardDescription>
          Calm reminders for daily check-ins, shared activities, and Sunday
          weekly reviews.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-muted-ink">
          Notification schedules, quiet hours, and PWA push preferences will be
          configured in the Notifications milestone.
        </p>
      </CardContent>
    </Card>
  );
}
