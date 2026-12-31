"use client";

import * as React from "react";
import { VisibilityControl } from "@/components/shared/visibility-control";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { VisibilityScope } from "@/types/domain";

export function PrivacyPanel() {
  const [defaultScope, setDefaultScope] =
    React.useState<VisibilityScope>("private");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Default note visibility</CardTitle>
        <CardDescription>
          Choose whether new reflections start as Private or Shared with your
          partner. Persistence will be enabled in a later milestone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-background p-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-ink">
              New entries start as
            </p>
            <p className="text-xs text-muted-ink">
              You can always change visibility on any individual item.
            </p>
          </div>
          <VisibilityControl value={defaultScope} onChange={setDefaultScope} />
        </div>
      </CardContent>
    </Card>
  );
}
