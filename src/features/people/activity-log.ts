import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/types/database";

export type CollaborationEventType =
  | "member_joined"
  | "member_left"
  | "invitation_sent"
  | "invitation_revoked"
  | "shared_goal_created"
  | "shared_goal_updated"
  | "milestone_completed"
  | "shared_activity_scheduled"
  | "shared_activity_rescheduled"
  | "shared_activity_completed"
  | "shared_project_created"
  | "shared_project_updated"
  | "savings_goal_created"
  | "savings_contribution_recorded"
  | "savings_transaction_confirmed"
  | "shared_record_archived";

/**
 * Records a collaboration event in `public.workspace_activity_events`.
 * IMPORTANT: Call ONLY for `shared` records or workspace membership lifecycle events.
 * Never log `private` or `counts_only` personal records here.
 */
export async function logWorkspaceActivityEvent(params: {
  supabase: SupabaseClient<Database>;
  workspaceId: string;
  actorId: string;
  eventType: CollaborationEventType;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, Json>;
}): Promise<void> {
  await params.supabase.from("workspace_activity_events").insert({
    workspace_id: params.workspaceId,
    actor_id: params.actorId,
    event_type: params.eventType,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    summary: params.summary.slice(0, 300),
    metadata: params.metadata ?? {},
  });
}
