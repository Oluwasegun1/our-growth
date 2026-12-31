"use client";

import { useRouter } from "next/navigation";
import { QuickActionFormHost } from "@/features/quick-actions/components/QuickActionFormHost";
import type { QuickActionId } from "@/features/quick-actions/types/quick-actions";

export function NewActionPageClient({
  actionId,
  destination,
}: {
  actionId: QuickActionId;
  destination: string;
}) {
  const router = useRouter();

  return (
    <QuickActionFormHost
      actionId={actionId}
      onSuccess={() => {
        router.push(destination);
        router.refresh();
      }}
      onCancel={() => {
        router.back();
      }}
    />
  );
}
