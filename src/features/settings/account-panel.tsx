"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Users } from "lucide-react";
import type {
  InvitationRow,
  WorkspaceMemberSummary,
} from "@/features/auth/queries";
import { InvitePartnerModal } from "@/features/people/components/InvitePartnerModal";
import { AppButton } from "@/components/ui/app-button";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface AccountPanelProps {
  userEmail: string;
  workspaceName: string;
  maxMembers: number;
  members: readonly WorkspaceMemberSummary[];
  invitations: readonly InvitationRow[];
  appUrl?: string;
  renderedAtMs: number;
}

export function AccountPanel({
  userEmail,
  workspaceName,
  maxMembers,
  members,
  invitations,
  renderedAtMs,
}: AccountPanelProps) {
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const hasOpenPartnerSlot = members.length < maxMembers;
  const activePendingCount = invitations.filter(
    (inv) =>
      inv.status === "pending" &&
      new Date(inv.expires_at).getTime() > renderedAtMs,
  ).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>{workspaceName}</CardTitle>
              <CardDescription>
                {members.length} of {maxMembers} partners active
                {activePendingCount > 0
                  ? ` · ${activePendingCount} invitation pending`
                  : ""}
              </CardDescription>
            </div>
            <AvatarGroup
              showNames
              items={members.map((m, idx) => ({
                id: m.userId,
                name: m.displayName,
                initials: m.initials,
                src: m.avatarUrl,
                tone: idx === 0 ? "primary" : "accent",
              }))}
            />
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2.5">
          <AppButton asChild leftIcon={<Users />} rightIcon={<ArrowRight />}>
            <Link href="/people">Manage people &amp; invitations</Link>
          </AppButton>
          {hasOpenPartnerSlot ? (
            <AppButton
              variant="outline"
              onClick={() => setInviteOpen(true)}
            >
              Invite partner
            </AppButton>
          ) : (
            <Badge variant="done">Both partners connected</Badge>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>
            Signed in as{" "}
            <strong className="font-medium text-text-primary">
              {userEmail}
            </strong>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/auth/signout" method="post">
            <AppButton type="submit" variant="outline" leftIcon={<LogOut />}>
              Sign out of this device
            </AppButton>
          </form>
        </CardContent>
      </Card>

      <InvitePartnerModal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        workspaceName={workspaceName}
      />
    </div>
  );
}
