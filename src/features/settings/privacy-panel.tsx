"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Hash, Lock, Users } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { VisibilityControl } from "@/components/shared/visibility-control";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updatePrivacyPreferencesAction } from "@/features/people/actions";
import type { VisibilityScope } from "@/types/domain";

export interface PrivacyPanelProps {
  initialDefaultVisibility: VisibilityScope;
  partnerName: string | null;
}

export function PrivacyPanel({
  initialDefaultVisibility,
  partnerName,
}: PrivacyPanelProps) {
  const [defaultScope, setDefaultScope] = React.useState<VisibilityScope>(
    initialDefaultVisibility,
  );
  const [saving, setSaving] = React.useState(false);

  async function handleSave(next: VisibilityScope) {
    const prev = defaultScope;
    setDefaultScope(next);
    setSaving(true);
    const res = await updatePrivacyPreferencesAction({
      defaultVisibility: next,
    });
    setSaving(false);
    if (!res.ok) {
      setDefaultScope(prev);
      toast.error(res.error ?? "Could not save default visibility.");
      return;
    }
    toast.success("Default visibility saved");
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Default visibility</CardTitle>
          <CardDescription>
            Choose the starting visibility for your personal records. You can
            always override this on any individual goal, commitment, or note.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle/50 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text-primary">
                New personal entries start as
              </p>
              <p className="text-xs text-text-secondary">
                Private entries are never visible to{" "}
                {partnerName ?? "another workspace member"}.
              </p>
            </div>
            <VisibilityControl
              value={defaultScope}
              disabled={saving}
              onChange={handleSave}
            />
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <div className="space-y-1 rounded-lg border border-border p-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-text-primary">
                <Lock className="size-3.5 text-text-secondary" aria-hidden="true" />
                Private
              </p>
              <p className="type-caption text-text-secondary">
                Only you can access the record. Enforced by database Row Level
                Security.
              </p>
            </div>
            <div className="space-y-1 rounded-lg border border-border p-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-text-primary">
                <Hash className="size-3.5 text-accent" aria-hidden="true" />
                Counts only
              </p>
              <p className="type-caption text-text-secondary">
                Your partner can see aggregate completion totals, never titles
                or content.
              </p>
            </div>
            <div className="space-y-1 rounded-lg border border-border p-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-text-primary">
                <Users className="size-3.5 text-primary" aria-hidden="true" />
                Shared
              </p>
              <p className="type-caption text-text-secondary">
                Both active workspace members can read and collaborate on the
                record.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-text-primary">
              Workspace membership &amp; access
            </p>
            <p className="type-caption text-text-secondary">
              Review who belongs to your workspace or revoke pending
              invitations.
            </p>
          </div>
          <AppButton asChild variant="outline" size="sm">
            <Link href="/people">Manage people</Link>
          </AppButton>
        </CardContent>
      </Card>
    </div>
  );
}
